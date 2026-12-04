import type { NextRequest } from "next/server";

// Limiteur de débit en mémoire (fenêtre glissante, par IP et par usage).
// Best-effort : compteur propre à chaque instance du serveur, remis à zéro au
// redémarrage. Suffisant contre le spam basique sur un déploiement mono-instance.
//
// Les limites restent volontairement larges : sur les réseaux mobiles africains,
// beaucoup de personnes partagent la même IP publique (CGNAT), et une collecte
// de terrain peut passer par un seul téléphone ou un seul Wi-Fi.

const hits = new Map<string, number[]>();

export function clientIp(req: NextRequest): string {
  // Railway (et la plupart des proxys) posent X-Real-IP ; sinon on prend la
  // dernière entrée de X-Forwarded-For, ajoutée par le proxy (la première peut
  // être forgée par le client).
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return "unknown";
}

function envInt(name: string, fallback: number): number {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * Enregistre un passage et indique s'il dépasse la limite.
 * @returns `null` si autorisé, sinon le nombre de secondes avant de réessayer.
 */
export function rateLimit(
  req: NextRequest,
  bucket: string,
  opts: { envVar: string; defaultMax: number; windowMs: number },
): number | null {
  const max = envInt(opts.envVar, opts.defaultMax);
  const key = `${bucket}:${clientIp(req)}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < opts.windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return Math.ceil((opts.windowMs - (now - recent[0])) / 1000);
  }
  recent.push(now);
  hits.set(key, recent);
  // Ménage occasionnel pour éviter que la Map grossisse indéfiniment.
  if (hits.size > 5000) {
    hits.forEach((arr, k) => {
      if (!arr.some((t) => now - t < opts.windowMs)) hits.delete(k);
    });
  }
  return null;
}
