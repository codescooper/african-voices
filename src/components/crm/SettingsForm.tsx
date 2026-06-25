"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface KeyStatus {
  configured: boolean;
  last4: string | null;
}

interface SettingsState {
  provider: string;
  model: string;
  keys: Record<string, KeyStatus>;
}

const PROVIDERS = [
  { value: "mistral", label: "Mistral (recherche web intégrée)" },
  { value: "tavily", label: "Tavily (gratuit ~1000/mois)" },
  { value: "brave", label: "Brave Search (gratuit ~2000/mois)" },
  { value: "serpapi", label: "SerpAPI (non implémenté)" },
  { value: "bing", label: "Bing Search (non implémenté)" },
  { value: "manual", label: "Manuel (aucune recherche automatique)" },
];

const PROVIDER_HINTS: Record<string, string> = {
  mistral:
    "Modèles en free tier, mais le connecteur web_search est facturé (~0,03 $/appel). Clé : console.mistral.ai",
  tavily:
    "API conçue pour l'IA. Free tier ~1000 requêtes/mois. Clé : app.tavily.com",
  brave:
    "Recherche web généraliste. Free tier ~2000 requêtes/mois. Clé : brave.com/search/api",
  serpapi: "Non implémenté pour l'instant.",
  bing: "Non implémenté pour l'instant.",
  manual:
    "Aucune recherche automatique : la file Découvertes se remplit à la main.",
};

const KEYED_PROVIDERS = ["mistral", "tavily", "brave"] as const;
const PROVIDER_SHORT: Record<string, string> = {
  mistral: "Mistral",
  tavily: "Tavily",
  brave: "Brave",
};

export function SettingsForm({ initial }: { initial: SettingsState }) {
  const router = useRouter();
  const [provider, setProvider] = useState(initial.provider);
  const [model, setModel] = useState(initial.model);
  const [apiKey, setApiKey] = useState("");
  const [keys, setKeys] = useState<Record<string, KeyStatus>>(initial.keys);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [testMsg, setTestMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);

  const current: KeyStatus = keys[provider] ?? { configured: false, last4: null };

  async function save() {
    setBusy(true);
    setSavedMsg(null);
    setTestMsg(null);
    try {
      const res = await fetch("/api/admin/ecosystem-crm/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, model, apiKey }),
      });
      if (res.status === 401) {
        router.push("/ecosystem-crm/login");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSavedMsg(data.error || "Enregistrement impossible.");
        return;
      }
      const data: SettingsState = await res.json();
      setProvider(data.provider);
      setModel(data.model);
      setKeys(data.keys);
      setApiKey(""); // ne conserve jamais la clé en clair dans le champ
      setSavedMsg("Réglages enregistrés ✓");
    } catch {
      setSavedMsg("Erreur réseau.");
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setTesting(true);
    setTestMsg(null);
    try {
      const res = await fetch("/api/admin/ecosystem-crm/settings/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, apiKey }),
      });
      if (res.status === 401) {
        router.push("/ecosystem-crm/login");
        return;
      }
      const data = await res.json().catch(() => ({}));
      setTestMsg({
        ok: Boolean(data.ok),
        text: data.message || data.error || "Réponse inattendue.",
      });
    } catch {
      setTestMsg({ ok: false, text: "Erreur réseau." });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="glass max-w-xl space-y-5 p-6">
      <div className="space-y-1.5">
        <label className="text-sm text-slate-300">Fournisseur actif</label>
        <select
          value={provider}
          onChange={(e) => {
            setProvider(e.target.value);
            setApiKey("");
            setTestMsg(null);
          }}
          className="field-input"
        >
          {PROVIDERS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        {PROVIDER_HINTS[provider] && (
          <p className="text-[11px] text-slate-500">{PROVIDER_HINTS[provider]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-sm text-slate-300">
          Clé API — {PROVIDER_SHORT[provider] ?? provider}
        </label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          autoComplete="off"
          placeholder={
            current.configured
              ? `Configurée (••••${current.last4}) — laissez vide pour conserver`
              : "Collez votre clé API ici"
          }
          className="field-input"
        />
        <p className="text-[11px] text-slate-500">
          La clé est stockée côté serveur, par fournisseur, et n&apos;est jamais
          réaffichée. Laissez vide pour conserver la clé actuelle de ce
          fournisseur.
        </p>
      </div>

      {provider === "mistral" && (
        <div className="space-y-1.5">
          <label className="text-sm text-slate-300">Modèle Mistral</label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="mistral-medium-latest"
            className="field-input"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button
          type="button"
          onClick={test}
          disabled={testing}
          className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5 disabled:opacity-50"
        >
          {testing ? "Test…" : "Tester la connexion"}
        </button>
        {savedMsg && <span className="text-sm text-slate-300">{savedMsg}</span>}
      </div>

      {testMsg && (
        <p
          className={`rounded-lg border px-3 py-2 text-sm ${
            testMsg.ok
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-300"
          }`}
        >
          {testMsg.text}
        </p>
      )}

      <div className="space-y-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-400">
        <p className="font-medium text-slate-300">Clés mémorisées</p>
        {KEYED_PROVIDERS.map((p) => {
          const s = keys[p] ?? { configured: false, last4: null };
          return (
            <p key={p}>
              {PROVIDER_SHORT[p]} :{" "}
              {s.configured ? (
                <span className="text-emerald-300">configurée (••••{s.last4})</span>
              ) : (
                <span className="text-slate-500">non configurée</span>
              )}
              {p === provider && <span className="text-brand-light"> · actif</span>}
            </p>
          );
        })}
      </div>
    </div>
  );
}
