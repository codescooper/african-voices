import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/crm/auth";
import {
  getSearchConfig,
  getApiKeyForProvider,
  looksMasked,
} from "@/lib/crm/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// fetch avec timeout de 15 s.
async function timedFetch(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function invalidKey(name: string, status: number) {
  return NextResponse.json({
    ok: status === 401 || status === 403,
    error:
      status === 401 || status === 403
        ? `Clé ${name} invalide (${status}).`
        : `${name} a répondu : ${status}.`,
  });
}

// POST /api/admin/ecosystem-crm/settings/test
// Vérifie la validité de la clé du fournisseur configuré (ou fournie) par un
// appel léger. Mistral : GET /v1/models (pas de recherche facturée). Tavily /
// Brave : une requête minimale (1 résultat).
export async function POST(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const provider = typeof body?.provider === "string" ? body.provider : null;
  const providedKey =
    typeof body?.apiKey === "string" &&
    body.apiKey.trim() !== "" &&
    !looksMasked(body.apiKey)
      ? body.apiKey.trim()
      : null;

  const cfg = await getSearchConfig();
  const useProvider = provider || cfg.provider;
  // Clé à tester : celle saisie, sinon la clé stockée DU fournisseur sélectionné.
  const key = providedKey || (await getApiKeyForProvider(useProvider));

  if (!key) {
    return NextResponse.json({
      ok: false,
      error: "Aucune clé API configurée à tester.",
    });
  }

  try {
    if (useProvider === "mistral") {
      const res = await timedFetch("https://api.mistral.ai/v1/models", {
        headers: { Authorization: `Bearer ${key}` },
      });
      return res.ok
        ? NextResponse.json({ ok: true, message: "Connexion Mistral réussie ✓" })
        : invalidKey("Mistral", res.status);
    }

    if (useProvider === "tavily") {
      const res = await timedFetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({ api_key: key, query: "test", max_results: 1 }),
      });
      return res.ok
        ? NextResponse.json({ ok: true, message: "Connexion Tavily réussie ✓" })
        : invalidKey("Tavily", res.status);
    }

    if (useProvider === "brave") {
      const res = await timedFetch(
        "https://api.search.brave.com/res/v1/web/search?q=test&count=1",
        { headers: { Accept: "application/json", "X-Subscription-Token": key } },
      );
      return res.ok
        ? NextResponse.json({ ok: true, message: "Connexion Brave réussie ✓" })
        : invalidKey("Brave", res.status);
    }
  } catch {
    return NextResponse.json({
      ok: false,
      error: `Connexion impossible à l'API ${useProvider} (réseau / timeout).`,
    });
  }

  // Fournisseurs restants : pas de faux positif.
  return NextResponse.json({
    ok: false,
    error: `Test indisponible : le fournisseur « ${useProvider} » n'est pas encore implémenté. Utilisez Mistral, Tavily ou Brave.`,
  });
}
