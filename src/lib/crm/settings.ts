import { prisma } from "@/lib/prisma";

// Réglages du CRM persistés en base (modèle EcosystemSetting). Côté serveur
// uniquement — ne jamais exposer `search_api_key` en clair au client.

export const SETTING_KEYS = {
  searchProvider: "search_provider",
  searchApiKey: "search_api_key",
  mistralModel: "mistral_model",
} as const;

export type SearchProvider =
  | "mistral"
  | "serpapi"
  | "tavily"
  | "brave"
  | "bing"
  | "manual";

export const DEFAULT_MISTRAL_MODEL = "mistral-medium-latest";

export async function getSetting(key: string): Promise<string | null> {
  const row = await prisma.ecosystemSetting.findUnique({ where: { key } });
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.ecosystemSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export interface MistralConfig {
  provider: SearchProvider;
  apiKey: string | null;
  model: string;
}

// Résout la configuration de recherche : la base prime, l'environnement sert de
// repli (pour CI / cron sans UI).
export async function getSearchConfig(): Promise<MistralConfig> {
  const [providerDb, keyDb, modelDb] = await Promise.all([
    getSetting(SETTING_KEYS.searchProvider),
    getSetting(SETTING_KEYS.searchApiKey),
    getSetting(SETTING_KEYS.mistralModel),
  ]);

  const provider = (providerDb ||
    process.env.SEARCH_PROVIDER ||
    "mistral") as SearchProvider;

  const envKey =
    provider === "mistral"
      ? process.env.MISTRAL_API_KEY || process.env.SEARCH_API_KEY
      : process.env.SEARCH_API_KEY;

  const apiKey = keyDb || envKey || null;
  const model = modelDb || process.env.MISTRAL_MODEL || DEFAULT_MISTRAL_MODEL;

  return { provider, apiKey, model };
}

// Masque un secret pour l'affichage : ne révèle que les 4 derniers caractères.
export function maskSecret(value: string | null | undefined): string | null {
  if (!value) return null;
  const last4 = value.slice(-4);
  return `••••••••${last4}`;
}

// Détecte si une chaîne reçue du client est un masque (à ne pas réécrire).
export function looksMasked(value: string | null | undefined): boolean {
  return typeof value === "string" && value.includes("••••");
}
