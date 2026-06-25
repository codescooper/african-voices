// Fournisseur de recherche Mistral via le connecteur web_search de l'Agents API.
// Endpoint : POST https://api.mistral.ai/v1/conversations
//
// Robustesse (cf. revue) :
// - le JSON renvoyé par le modèle n'est jamais garanti → parsing best-effort ;
// - la source de vérité structurée, ce sont les `tool_reference` (url/title/source) ;
// - `content` peut être une chaîne OU une liste de chunks ;
// - AbortController (timeout) + retry/backoff sur 429/5xx.

import type { RawFinding } from "./types";

const MISTRAL_URL = "https://api.mistral.ai/v1/conversations";
const REQUEST_TIMEOUT_MS = 75_000;
const MAX_RETRIES = 2;

interface ToolRef {
  url: string;
  title: string | null;
  source: string | null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isHttpUrl(u: unknown): u is string {
  return typeof u === "string" && /^https?:\/\//i.test(u);
}

async function fetchWithRetry(
  body: unknown,
  apiKey: string,
): Promise<Response> {
  let lastErr: unknown = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(MISTRAL_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if ((res.status === 429 || res.status >= 500) && attempt < MAX_RETRIES) {
        const retryAfter = Number(res.headers.get("retry-after"));
        const wait =
          Number.isFinite(retryAfter) && retryAfter > 0
            ? retryAfter * 1000
            : 2 ** attempt * 1000 + 500;
        await sleep(wait);
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt < MAX_RETRIES) {
        await sleep(2 ** attempt * 1000);
        continue;
      }
    }
  }
  throw lastErr ?? new Error("Échec de la requête Mistral.");
}

// Extrait le texte agrégé et les références d'outil de la réponse.
function extractResponse(json: unknown): { text: string; refs: ToolRef[] } {
  let text = "";
  const refs: ToolRef[] = [];
  const outputs =
    json && typeof json === "object" && Array.isArray((json as Record<string, unknown>).outputs)
      ? ((json as Record<string, unknown>).outputs as unknown[])
      : [];

  for (const o of outputs) {
    if (!o || typeof o !== "object") continue;
    const content = (o as Record<string, unknown>).content;
    if (typeof content === "string") {
      text += content + "\n";
      continue;
    }
    if (Array.isArray(content)) {
      for (const c of content) {
        if (!c || typeof c !== "object") continue;
        const chunk = c as Record<string, unknown>;
        if (chunk.type === "text" && typeof chunk.text === "string") {
          text += chunk.text + "\n";
        } else if (chunk.type === "tool_reference" && isHttpUrl(chunk.url)) {
          refs.push({
            url: chunk.url,
            title: typeof chunk.title === "string" ? chunk.title : null,
            source: typeof chunk.source === "string" ? chunk.source : null,
          });
        }
      }
    }
  }
  return { text, refs };
}

// Best-effort : tente d'extraire un tableau de findings depuis le texte du modèle.
function parseFindingsJson(text: string): RawFinding[] {
  const tryParse = (raw: string): RawFinding[] | null => {
    try {
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed)
        ? parsed
        : parsed && Array.isArray(parsed.findings)
          ? parsed.findings
          : null;
      if (!arr) return null;
      return arr
        .map((item: Record<string, unknown>): RawFinding | null => {
          const url = item?.url;
          if (!isHttpUrl(url)) return null;
          return {
            title:
              typeof item.title === "string" && item.title.trim()
                ? item.title.trim()
                : url,
            url,
            snippet: typeof item.snippet === "string" ? item.snippet : null,
            sourceName:
              typeof item.sourceName === "string"
                ? item.sourceName
                : typeof item.source === "string"
                  ? (item.source as string)
                  : null,
          };
        })
        .filter((x: RawFinding | null): x is RawFinding => x !== null);
    } catch {
      return null;
    }
  };

  const objMatch = text.match(/\{[\s\S]*\}/);
  if (objMatch) {
    const r = tryParse(objMatch[0]);
    if (r && r.length) return r;
  }
  const arrMatch = text.match(/\[[\s\S]*\]/);
  if (arrMatch) {
    const r = tryParse(arrMatch[0]);
    if (r) return r;
  }
  return [];
}

export async function mistralSearch(
  query: string,
  apiKey: string,
  model: string,
): Promise<RawFinding[]> {
  const prompt = `Tu es un assistant de recherche documentaire pour un projet de corpus linguistique sur le dioula / jula de Côte d'Ivoire, les langues mandé, les langues ivoiriennes et le NLP africain.

Effectue une recherche web pour la requête suivante : « ${query} ».

Sélectionne les sources réellement pertinentes (chercheurs, publications, laboratoires, organisations, datasets, corpus, dictionnaires, guides orthographiques, radios locales, financements, conférences, communautés open source).

Réponds UNIQUEMENT par un objet JSON valide de la forme :
{"findings":[{"title":"...","url":"https://...","snippet":"résumé court","sourceName":"nom du site/source"}]}

N'invente aucune URL : n'inclus que des liens réellement trouvés. Pas de texte hors du JSON.`;

  const body = {
    model,
    inputs: [{ role: "user", content: prompt }],
    tools: [{ type: "web_search" }],
    completion_args: { temperature: 0.3 },
  };

  const res = await fetchWithRetry(body, apiKey);
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Mistral ${res.status} : ${detail.slice(0, 200)}`);
  }
  const json = await res.json();
  const { text, refs } = extractResponse(json);

  // Fusion : les findings JSON (avec extraits) priment, complétés par les
  // tool_reference non encore présents (sources fiables).
  const byUrl = new Map<string, RawFinding>();
  for (const f of parseFindingsJson(text)) {
    if (isHttpUrl(f.url)) byUrl.set(f.url, f);
  }
  for (const r of refs) {
    if (!byUrl.has(r.url)) {
      byUrl.set(r.url, {
        title: r.title?.trim() || r.url,
        url: r.url,
        snippet: null,
        sourceName: r.source,
      });
    }
  }
  return [...byUrl.values()];
}
