// Authentification « gate léger » du CRM Écosystème.
//
// IMPORTANT : ce module doit rester **compatible Edge runtime** (il est importé
// par src/middleware.ts). N'utiliser QUE l'API Web Crypto standard — surtout pas
// `node:crypto` ni `@/lib/prisma`.
//
// Modèle : un cookie de session contient `base64url(payload).base64url(hmac)` où
// payload = {exp} (timestamp d'expiration) et hmac = HMAC-SHA-256(payload) signé
// avec ADMIN_PASSWORD. On vérifie la signature (comparaison à temps constant) et
// l'expiration. Ce n'est pas un système d'auth multi-utilisateurs : c'est un
// verrou par mot de passe partagé pour un outil interne.

export const CRM_COOKIE_NAME = "av_crm_session";
export const CRM_SESSION_TTL_SEC = 60 * 60 * 12; // 12 h

const encoder = new TextEncoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlEncode(str: string): string {
  return bytesToBase64Url(encoder.encode(str));
}

function base64UrlDecode(str: string): string {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function hmacSign(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return bytesToBase64Url(new Uint8Array(sig));
}

// Comparaison à temps constant (évite l'oracle de timing trivial du `===`).
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Vérifie un mot de passe fourni contre ADMIN_PASSWORD (temps constant).
export function checkAdminPassword(input: string): boolean {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return false;
  return safeEqual(input, secret);
}

// `true` si la fonctionnalité de gate est configurée (ADMIN_PASSWORD défini).
export function isAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

// Secret de SIGNATURE des sessions, séparé du mot de passe quand CRM_SESSION_SECRET
// est défini : ainsi, bruteforcer le mot de passe ne permet pas de forger des
// sessions, et changer le secret invalide toutes les sessions sans toucher au
// mot de passe. Repli sur ADMIN_PASSWORD si CRM_SESSION_SECRET absent.
function sessionSecret(): string | undefined {
  return process.env.CRM_SESSION_SECRET || process.env.ADMIN_PASSWORD;
}

// Crée un token de session signé. `null` si aucun secret n'est configuré.
export async function createSessionToken(
  ttlSec: number = CRM_SESSION_TTL_SEC,
): Promise<string | null> {
  const secret = sessionSecret();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  const payload = base64UrlEncode(JSON.stringify({ exp }));
  const sig = await hmacSign(secret, payload);
  return `${payload}.${sig}`;
}

// Vérifie un token de session : signature valide + non expiré.
export async function verifySessionToken(
  token: string | undefined | null,
): Promise<boolean> {
  const secret = sessionSecret();
  if (!secret || !token) return false;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = await hmacSign(secret, payload);
  if (!safeEqual(sig, expected)) return false;
  try {
    const data = JSON.parse(base64UrlDecode(payload)) as { exp?: unknown };
    if (typeof data.exp !== "number") return false;
    return Math.floor(Date.now() / 1000) <= data.exp;
  } catch {
    return false;
  }
}

// Interface minimale d'un objet requête porteur de cookies (NextRequest ou
// objet maison) — évite de coupler ce module au type NextRequest.
interface CookieCarrier {
  cookies: { get(name: string): { value: string } | undefined };
}

// `true` si la requête porte un cookie de session valide. À appeler en tête de
// chaque route API admin (defense in depth, en plus du middleware).
export async function requireAdmin(req: CookieCarrier): Promise<boolean> {
  const token = req.cookies.get(CRM_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
