// Fournisseur de recherche Brave Search API (https://brave.com/search/api/).
// Free tier ~2000 requêtes/mois (1 req/s).
//
// GET https://api.search.brave.com/res/v1/web/search?q=...
// Auth : header X-Subscription-Token.

import type { RawFinding } from "./types";
import { fetchWithRetry, hostnameOf, isHttpUrl, stripHtml } from "./http";

export async function braveSearch(
  query: string,
  apiKey: string,
): Promise<RawFinding[]> {
  const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(
    query,
  )}&count=10`;

  const res = await fetchWithRetry(
    url,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip",
        "X-Subscription-Token": apiKey,
      },
    },
    { timeoutMs: 30_000 },
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Brave ${res.status} : ${detail.slice(0, 200)}`);
  }

  const json = await res.json();
  const results = Array.isArray(json?.web?.results) ? json.web.results : [];
  const out: RawFinding[] = [];
  for (const r of results) {
    if (!isHttpUrl(r?.url)) continue;
    const desc =
      typeof r.description === "string" ? stripHtml(r.description).slice(0, 1000) : null;
    out.push({
      title:
        typeof r.title === "string" && r.title.trim()
          ? stripHtml(r.title.trim())
          : r.url,
      url: r.url,
      snippet: desc,
      sourceName:
        typeof r?.profile?.name === "string" ? r.profile.name : hostnameOf(r.url),
    });
  }
  return out;
}
