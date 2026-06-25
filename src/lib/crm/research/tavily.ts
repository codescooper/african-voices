// Fournisseur de recherche Tavily (https://tavily.com) — API pensée pour les
// agents IA, free tier ~1000 crédits/mois. Renvoie directement un JSON
// structuré : pas besoin de faire interpréter le résultat par un LLM.
//
// POST https://api.tavily.com/search
// Auth : Bearer (header) — la clé est aussi acceptée dans le body (api_key)
// pour compatibilité ascendante.

import type { RawFinding } from "./types";
import { fetchWithRetry, hostnameOf, isHttpUrl } from "./http";

export async function tavilySearch(
  query: string,
  apiKey: string,
): Promise<RawFinding[]> {
  const res = await fetchWithRetry(
    "https://api.tavily.com/search",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        max_results: 10,
        search_depth: "basic",
        include_answer: false,
      }),
    },
    { timeoutMs: 30_000 },
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Tavily ${res.status} : ${detail.slice(0, 200)}`);
  }

  const json = await res.json();
  const results = Array.isArray(json?.results) ? json.results : [];
  const out: RawFinding[] = [];
  for (const r of results) {
    if (!isHttpUrl(r?.url)) continue;
    out.push({
      title:
        typeof r.title === "string" && r.title.trim() ? r.title.trim() : r.url,
      url: r.url,
      snippet: typeof r.content === "string" ? r.content.slice(0, 1000) : null,
      sourceName: hostnameOf(r.url),
    });
  }
  return out;
}
