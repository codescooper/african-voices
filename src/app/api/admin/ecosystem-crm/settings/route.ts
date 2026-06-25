import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/crm/auth";
import {
  getSearchConfig,
  maskSecret,
  setSetting,
  looksMasked,
  SETTING_KEYS,
} from "@/lib/crm/settings";
import { settingsSchema } from "@/lib/crm/schemas";
import { flattenZodErrors } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Renvoie l'état des réglages SANS jamais exposer la clé en clair.
async function publicState() {
  const cfg = await getSearchConfig();
  return {
    provider: cfg.provider,
    model: cfg.model,
    configured: Boolean(cfg.apiKey),
    maskedKey: maskSecret(cfg.apiKey),
  };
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

  // No-op si la clé est vide ou si c'est le masque (sinon on détruirait la vraie
  // clé à chaque enregistrement du formulaire).
  if (apiKey && apiKey.trim() !== "" && !looksMasked(apiKey)) {
    await setSetting(SETTING_KEYS.searchApiKey, apiKey.trim());
  }

  return NextResponse.json(await publicState());
}
