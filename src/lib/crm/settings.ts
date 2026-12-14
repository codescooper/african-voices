import { prisma } from "@/lib/prisma";

// Réglages du CRM persistés en base (modèle EcosystemSetting). Côté serveur
// uniquement — ne jamais exposer les clés en clair au client.
//
// Les clés API sont stockées PAR FOURNISSEUR (`search_api_key_<provider>`), ce
// qui permet de configurer Brave et Mistral en parallèle et de basculer
// de fournisseur sans recoller la clé.

export const SETTING_KEYS = {
  searchProvider: "search_provider",
  mistralModel: "mistral_model",
  // Clé générique héritée (avant le stockage par fournisseur) — lue en repli.
  legacyApiKey: "search_api_key",
} as const;

export type SearchProvider =
  | "mistral"
  | "serpapi"
  | "brave"
  | "bing"
  | "manual";

// Fournisseurs réellement implémentés (pour l'UI des clés).
export const IMPLEMENTED_PROVIDERS: SearchProvider[] = ["mistral", "brave"];

const KNOWN_PROVIDERS: SearchProvider[] = ["mistral", "serpapi", "brave", "bing", "manual"];

// Un fournisseur inconnu ou retiré (ex. « tavily », encore présent dans un
// ancien réglage ou dans SEARCH_PROVIDER) bascule en mode manuel : aucune
// recherche n'est lancée tant qu'un fournisseur pris en charge n'est pas choisi.
export function normalizeProvider(value: string | null | undefined): SearchProvider {
  if (!value) return "mistral";
  return (KNOWN_PROVIDERS as string[]).includes(value)
    ? (value as SearchProvider)
    : "manual";
}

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

// Clé de réglage où est stockée la clé API d'un fournisseur donné.
export function apiKeySettingKey(provider: string): string {
  return `search_api_key_${provider}`;
}

// Clé API issue de l'environnement pour un fournisseur (repli sur la DB).
// MISTRAL_API_KEY appartient à Mistral ; SEARCH_API_KEY (générique) n'est
// rattachée qu'au fournisseur ciblé par SEARCH_PROVIDER — sinon une clé d'env
// « fuiterait » sur des fournisseurs non concernés.
function envKeyFor(provider: string): string | null {
  if (provider === "mistral" && process.env.MISTRAL_API_KEY) {
    return process.env.MISTRAL_API_KEY;
  }
  const envProvider = process.env.SEARCH_PROVIDER || "mistral";
  if (provider === envProvider && process.env.SEARCH_API_KEY) {
    return process.env.SEARCH_API_KEY;
  }
  return null;
}

// Résout la clé d'un fournisseur : DB par-fournisseur → DB héritée (rattachée au
// fournisseur ACTIF uniquement, car le modèle mono-fournisseur ne distinguait
// pas le fournisseur) → env.
export async function getApiKeyForProvider(
  provider: string,
): Promise<string | null> {
  const perProvider = await getSetting(apiKeySettingKey(provider));
  if (perProvider) return perProvider;

  const activeProvider =
    (await getSetting(SETTING_KEYS.searchProvider)) ||
    process.env.SEARCH_PROVIDER ||
    "mistral";
  if (provider === activeProvider) {
    const legacy = await getSetting(SETTING_KEYS.legacyApiKey);
    if (legacy) return legacy;
  }

  return envKeyFor(provider);
}

export interface SearchConfig {
  provider: SearchProvider;
  apiKey: string | null;
  model: string;
}

// Configuration du fournisseur ACTIF (utilisée par l'agent de recherche).
export async function getSearchConfig(): Promise<SearchConfig> {
  const [providerDb, modelDb] = await Promise.all([
    getSetting(SETTING_KEYS.searchProvider),
    getSetting(SETTING_KEYS.mistralModel),
  ]);
  const provider = normalizeProvider(providerDb || process.env.SEARCH_PROVIDER);
  const apiKey = await getApiKeyForProvider(provider);
  const model = modelDb || process.env.MISTRAL_MODEL || DEFAULT_MISTRAL_MODEL;
  return { provider, apiKey, model };
}

export interface ProviderKeyStatus {
  configured: boolean;
  last4: string | null;
}

// État (masqué) des clés de chaque fournisseur implémenté — pour l'UI.
export async function getProviderKeyStatuses(): Promise<
  Record<string, ProviderKeyStatus>
> {
  const out: Record<string, ProviderKeyStatus> = {};
  for (const p of IMPLEMENTED_PROVIDERS) {
    const key = await getApiKeyForProvider(p);
    out[p] = { configured: Boolean(key), last4: key ? key.slice(-4) : null };
  }
  return out;
}

// Masque un secret pour l'affichage : ne révèle que les 4 derniers caractères.
export function maskSecret(value: string | null | undefined): string | null {
  if (!value) return null;
  return `••••••••${value.slice(-4)}`;
}

// Détecte si une chaîne reçue du client est un masque (à ne pas réécrire).
export function looksMasked(value: string | null | undefined): boolean {
  return typeof value === "string" && value.includes("••••");
}
