import { NextRequest, NextResponse } from "next/server";
import {
  checkAdminPassword,
  createSessionToken,
  CRM_COOKIE_NAME,
  CRM_SESSION_TTL_SEC,
  isAuthConfigured,
} from "@/lib/crm/auth";

export const runtime = "nodejs";

// Rate-limiting en mémoire (best-effort) pour ralentir le brute-force du mot de
// passe partagé. Suffisant pour un outil interne mono-instance ; sur un
// déploiement multi-instance serverless, c'est par instance — prévoir un store
// partagé (Redis/DB) si le besoin se confirme.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;
const failuresByIp = new Map<string, number[]>();

function clientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function recentFailures(ip: string): number {
  const now = Date.now();
  const arr = (failuresByIp.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  failuresByIp.set(ip, arr);
  return arr.length;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// POST /api/admin/login — vérifie le mot de passe et pose le cookie de session.
export async function POST(req: NextRequest) {
  try {
    if (!isAuthConfigured()) {
      return NextResponse.json(
        {
          error:
            "Gate non configuré : définissez ADMIN_PASSWORD dans .env puis redémarrez le serveur.",
        },
        { status: 503 },
      );
    }

    const ip = clientIp(req);
    if (recentFailures(ip) >= MAX_FAILURES) {
      return NextResponse.json(
        { error: "Trop de tentatives. Réessayez dans quelques minutes." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }

    const body = await req.json().catch(() => null);
    const password = typeof body?.password === "string" ? body.password : "";
    if (!checkAdminPassword(password)) {
      // Enregistre l'échec + petit délai pour ralentir les scripts.
      const arr = failuresByIp.get(ip) || [];
      arr.push(Date.now());
      failuresByIp.set(ip, arr);
      await sleep(300);
      return NextResponse.json(
        { error: "Mot de passe incorrect." },
        { status: 401 },
      );
    }

    const token = await createSessionToken();
    if (!token) {
      return NextResponse.json(
        { error: "Impossible de créer la session." },
        { status: 500 },
      );
    }

    failuresByIp.delete(ip); // succès → réinitialise le compteur
    const res = NextResponse.json({ ok: true });
    res.cookies.set(CRM_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: CRM_SESSION_TTL_SEC,
    });
    return res;
  } catch (err) {
    console.error("[POST /api/admin/login]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
