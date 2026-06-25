import { prisma } from "@/lib/prisma";
import { getSearchConfig } from "@/lib/crm/settings";
import { mistralSearch } from "./mistral";
import { tavilySearch } from "./tavily";
import { braveSearch } from "./brave";
import type { RawFinding, RunReport } from "./types";

// Termes prioritaires du projet : leur présence augmente le score de pertinence.
const PRIORITY_TERMS = [
  "dioula", "jula", "dyula", "côte d'ivoire", "cote d'ivoire", "ivoir",
  "mandé", "mande", "bambara", "mandingue", "manding", "corpus", "nlp",
  "linguistique", "orthograph", "dictionnaire", "lexique", "masakhane",
];

const TYPE_RULES: { type: string; patterns: RegExp }[] = [
  { type: "DATASET", patterns: /(github\.com|huggingface\.co|kaggle|zenodo|dataset|corpus|\/data\b)/i },
  { type: "RESOURCE", patterns: /(\.pdf($|\?)|th[èe]se|these|dissertation|cairn|hal\.|hal-|erudit|jstor|researchgate|academia\.edu|openedition|revue|journal|article|grammaire|lexique|dictionnaire)/i },
  { type: "FUNDING", patterns: /(grant|funding|financ|appel\s*[àa]\s*projet|bourse|subvention|lacuna|fund)/i },
  { type: "MEDIA", patterns: /(radio|\bfm\b|t[ée]l[ée]vision|m[ée]dia|actualit|news|presse)/i },
  { type: "ORGANIZATION", patterns: /(universit|laboratoire|institut|\.edu($|\/)|\.ac\.|minist[èe]re|fondation|ong|\bngo\b|center|centre de recherche)/i },
  { type: "PERSON", patterns: /(linkedin\.com\/in\/|orcid\.org|professeur|docteur|\bdr\.?\b|\bpr\.?\b|chercheur|enseignant)/i },
];

function detectType(raw: RawFinding): string {
  const hay = `${raw.url} ${raw.title} ${raw.snippet ?? ""}`.toLowerCase();
  for (const rule of TYPE_RULES) {
    if (rule.patterns.test(hay)) return rule.type;
  }
  return "OTHER";
}

function scoreRelevance(query: string, raw: RawFinding): number {
  // Si le titre EST l'URL (cas sans titre fourni), ne pas le compter comme texte
  // sémantique : sinon le score dépend de fragments d'URL, ce qui le fausse.
  const titleText = raw.title === raw.url ? "" : raw.title;
  const hay = `${titleText} ${raw.snippet ?? ""}`.toLowerCase();
  let score = 20; // base : la source a été retournée par la recherche

  // Recoupement avec les mots de la requête (>3 lettres).
  const words = query
    .toLowerCase()
    .split(/[^a-zà-ÿ0-9]+/)
    .filter((w) => w.length > 3);
  const uniqueWords = Array.from(new Set(words));
  for (const w of uniqueWords) if (hay.includes(w)) score += 8;

  // Bonus termes prioritaires du projet.
  for (const t of PRIORITY_TERMS) if (hay.includes(t)) score += 6;

  // Léger bonus si un extrait existe (résultat plus riche).
  if (raw.snippet && raw.snippet.length > 40) score += 5;

  return Math.max(0, Math.min(100, Math.round(score)));
}

async function searchWithProvider(
  provider: string,
  apiKey: string,
  model: string,
  query: string,
): Promise<RawFinding[]> {
  switch (provider) {
    case "mistral":
      return mistralSearch(query, apiKey, model);
    case "tavily":
      return tavilySearch(query, apiKey);
    case "brave":
      return braveSearch(query, apiKey);
    // Encore non implémentés : repli explicite plutôt qu'un faux résultat.
    case "serpapi":
    case "bing":
      throw new Error(
        `Fournisseur « ${provider} » non encore implémenté. Utilisez Mistral, Tavily ou Brave.`,
      );
    default:
      return [];
  }
}

export async function runResearch(opts?: {
  queryIds?: string[];
}): Promise<RunReport> {
  const config = await getSearchConfig();

  // Mode manuel ou clé absente → on ne fabrique JAMAIS de faux résultats.
  if (config.provider === "manual" || !config.apiKey) {
    return {
      ok: 0,
      failed: 0,
      created: 0,
      skipped: true,
      message:
        "Aucune recherche lancée : fournisseur en mode manuel ou clé API non configurée (voir Réglages).",
      perQuery: [],
    };
  }

  const queries = await prisma.researchQuery.findMany({
    where: opts?.queryIds
      ? { id: { in: opts.queryIds } }
      : { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  const report: RunReport = {
    ok: 0,
    failed: 0,
    created: 0,
    skipped: false,
    perQuery: [],
  };

  // En série (évite les 429), try/catch isolé par requête.
  for (const q of queries) {
    try {
      const raw = await searchWithProvider(
        config.provider,
        config.apiKey,
        config.model,
        q.query,
      );

      // Insert groupé avec dédoublonnage par URL côté base (skipDuplicates) :
      // évite les violations de contrainte loggées par Prisma et c'est plus rapide.
      const rows = raw
        .filter((r) => r.url)
        .map((r) => ({
          queryId: q.id,
          title: r.title.slice(0, 500),
          url: r.url,
          snippet: r.snippet ? r.snippet.slice(0, 2000) : null,
          sourceName: r.sourceName ? r.sourceName.slice(0, 200) : null,
          detectedType: detectType(r) as never,
          relevanceScore: scoreRelevance(q.query, r),
          status: "NEW" as const,
        }));

      const inserted = await prisma.researchFinding.createMany({
        data: rows,
        skipDuplicates: true,
      });
      const createdForQuery = inserted.count;
      report.created += inserted.count;

      await prisma.researchQuery.update({
        where: { id: q.id },
        data: { lastRunAt: new Date() },
      });

      report.ok++;
      report.perQuery.push({
        query: q.query,
        found: raw.length,
        created: createdForQuery,
      });
    } catch (err) {
      report.failed++;
      const message = err instanceof Error ? err.message : String(err);
      report.perQuery.push({ query: q.query, error: message });
      console.error(`[research] query failed: "${q.query}"`, message);
    }
  }

  return report;
}
