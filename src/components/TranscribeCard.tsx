"use client";

import { useState } from "react";
import { useTranscriberKey } from "@/hooks/useTranscriberKey";

export interface TranscribeRecording {
  id: string;
  language: string;
  durationMs: number;
  count: number; // nombre de transcriptions déjà soumises
}

function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}m ${(s % 60).toString().padStart(2, "0")}s`;
}

type State =
  | { kind: "form" }
  | { kind: "submitting" }
  | { kind: "done" }
  | { kind: "duplicate" }
  | { kind: "error"; message: string };

export function TranscribeCard({ recording }: { recording: TranscribeRecording }) {
  const transcriberKey = useTranscriberKey();
  const [text, setText] = useState("");
  const [language, setLanguage] = useState(recording.language);
  const [state, setState] = useState<State>({ kind: "form" });

  async function submit() {
    if (!transcriberKey) return;
    if (text.trim().length < 2) {
      setState({ kind: "error", message: "La transcription est trop courte." });
      return;
    }
    setState({ kind: "submitting" });
    try {
      const res = await fetch("/api/transcriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordingId: recording.id,
          text: text.trim(),
          language: language.trim(),
          transcriberKey,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 201) {
        setState({ kind: "done" });
        return;
      }
      if (res.status === 409) {
        setState({ kind: "duplicate" });
        return;
      }
      setState({
        kind: "error",
        message: data.error || "Échec de l'envoi.",
      });
    } catch {
      setState({
        kind: "error",
        message: "Erreur réseau. Réessayez.",
      });
    }
  }

  const count = recording.count + (state.kind === "done" ? 1 : 0);

  return (
    <div className="glass space-y-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-medium text-brand-light">
          {recording.language}
        </span>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>{formatDuration(recording.durationMs)}</span>
          <span className="rounded-full bg-white/5 px-2 py-1">
            {count} transcription{count > 1 ? "s" : ""}
          </span>
        </div>
      </div>

      <audio controls preload="none" src={`/api/audio/${recording.id}`} className="w-full" />

      {state.kind === "done" && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          Merci ! Votre transcription a été soumise et attend une validation. 🙏
        </div>
      )}

      {state.kind === "duplicate" && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
          Vous avez déjà transcrit cet enregistrement.
        </div>
      )}

      {(state.kind === "form" ||
        state.kind === "submitting" ||
        state.kind === "error") && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="space-y-1.5">
              <label
                htmlFor={`t-${recording.id}`}
                className="block text-xs font-medium text-slate-300"
              >
                Transcription dans la langue d&apos;origine
              </label>
              <textarea
                id={`t-${recording.id}`}
                rows={3}
                className="field-input resize-none"
                placeholder="Écrivez ce que vous entendez…"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              aria-label="Langue de la transcription"
              className="field-input w-40"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            />
            <button
              type="button"
              onClick={submit}
              disabled={state.kind === "submitting" || !transcriberKey}
              className="rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {state.kind === "submitting" ? "Envoi…" : "Soumettre"}
            </button>
          </div>

          {state.kind === "error" && (
            <p className="text-sm text-rose-400">{state.message}</p>
          )}
        </div>
      )}
    </div>
  );
}
