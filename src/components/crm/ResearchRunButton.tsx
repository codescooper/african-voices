"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface RunResult {
  ok?: number;
  failed?: number;
  created?: number;
  skipped?: boolean;
  message?: string;
  error?: string;
}

export function ResearchRunButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);

  async function run() {
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/admin/ecosystem-crm/research/run", {
        method: "POST",
      });
      if (res.status === 401) {
        router.push("/ecosystem-crm/login");
        return;
      }
      const data: RunResult = await res.json().catch(() => ({}));
      setResult(data);
    } catch {
      setResult({ error: "Erreur réseau." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Recherche en cours…" : "▶ Lancer la recherche"}
      </button>
      {result && (
        <div className="text-right text-xs text-slate-400">
          <p>
            {result.error
              ? `Erreur : ${result.error}`
              : result.skipped
                ? result.message
                : `${result.created ?? 0} découverte(s) · ${result.ok ?? 0} requête(s) OK · ${result.failed ?? 0} échec(s)`}
          </p>
          {!result.error && !result.skipped && (result.created ?? 0) > 0 && (
            <Link
              href="/ecosystem-crm/findings"
              className="text-brand-light hover:underline"
            >
              Voir les découvertes →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
