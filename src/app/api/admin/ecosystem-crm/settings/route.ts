import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/crm/auth";
import {
  getSearchConfig,
  getProviderKeyStatuses,
  setSetting,
  looksMasked,
  apiKeySettingKey,
  SETTING_KEYS,
} from "@/lib/crm/settings";
import { settingsSchema } from "@/lib/crm/schemas";
import { flattenZodErrors } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// État public : fournisseur actif, modèle, et statut (masqué) des clés par
// fournisseur. Ne renvoie JAMAIS de clé en clair.
async function publicState() {
  const [cfg, keys] = await Promise.all([
    getSearchConfig(),
    getProviderKeyStatuses(),
  ]);
  return { provider: cfg.provider, model: cfg.model, keys };
}

export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  return NextResponse.json(await publicState());
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation échouée.", fields: flattenZodErrors(parsed.error) },
      { status: 422 },
    );
  }

  const { provider, apiKey, model } = parsed.data;
  await setSetting(SETTING_KEYS.searchProvider, provider);
  if (model) await setSetting(SETTING_KEYS.mistralModel, model);

  // La clé est stockée SOUS le fournisseur sélectionné (stockage parallèle).
  // No-op si vide ou si c'est le masque (sinon on détruirait la clé existante).
  if (apiKey && apiKey.trim() !== "" && !looksMasked(apiKey)) {
    await setSetting(apiKeySettingKey(provider), apiKey.trim());
  }

  return NextResponse.json(await publicState());
}
