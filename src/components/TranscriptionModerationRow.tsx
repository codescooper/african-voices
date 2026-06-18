"use client";

import { useState } from "react";
import { TRANSCRIPTION_STATUS } from "@/lib/constants";

type Status = "PENDING" | "APPROVED" | "REJECTED";

export interface ModerationItem {
  id: string;
  text: string;
  language: string;
  status: Status;
  recordingId: string;
}

export function TranscriptionModerationRow({ item }: { item: ModerationItem }) {
  const [status, setStatus] = useState<Status>(item.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function review(next: "APPROVED" | "REJECTED") {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/transcriptions/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Échec de la modération.");
        return;
      }
      setStatus(next);
    } catch {
      setError("Erreur réseau.");
    } finally {
      setBusy(false);
    }
  }

  const badge = TRANSCRIPTION_STATUS[status];

  return (
    <div className="glass space-y-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-medium text-brand-light">
          {item.language}
        </span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge.classes}`}>
          {badge.label}
        </span>
      </div>

      <audio
        controls
        preload="none"
        src={`/api/audio/${item.recordingId}`}
        className="w-full"
      />

      <p className="whitespace-pre-wrap rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200">
        {item.text}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => review("APPROVED")}
          disabled={busy || status === "APPROVED"}
          className="rounded-lg bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ✓ Approuver
        </button>
        <button
          type="button"
          onClick={() => review("REJECTED")}
          disabled={busy || status === "REJECTED"}
          className="rounded-lg bg-rose-500/20 px-4 py-2 text-sm font-medium text-rose-300 transition hover:bg-rose-500/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ✕ Rejeter
        </button>
        {error && <span className="text-sm text-rose-400">{error}</span>}
      </div>
    </div>
  );
}
