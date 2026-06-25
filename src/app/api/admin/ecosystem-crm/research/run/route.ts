import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/crm/auth";
import { runResearch } from "@/lib/crm/research/agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// La recherche web peut être longue (15 requêtes en série) — laisse de la marge.
export const maxDuration = 300;

// Comparaison à temps constant pour le secret de cron.
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// POST /api/admin/ecosystem-crm/research/run
// Déclenche l'agent de recherche. Accès : Bearer CRM_RESEARCH_SECRET (cron
// externe) OU session admin (bouton dans l'UI). Volontairement HORS du matcher
// du middleware pour rester appelable sans cookie par un cron.
export async function POST(req: NextRequest) {
  const secret = process.env.CRM_RESEARCH_SECRET;
  const auth = req.headers.get("authorization") || "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const viaSecret = Boolean(secret && bearer && safeEqual(bearer, secret));
  const viaCookie = await requireAdmin(req);

  if (!viaSecret && !viaCookie) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const report = await runResearch();
    return NextResponse.json(report);
  } catch (err) {
    console.error("[POST research/run]", err);
    return NextResponse.json(
      { error: "Erreur lors de l'exécution de la recherche." },
      { status: 500 },
    );
  }
}
