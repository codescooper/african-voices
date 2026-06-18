"use client";

import { RecordedAudio, useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useEffect } from "react";

function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, "0");
  const s = (totalSec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

interface Props {
  // Remonte l'audio enregistré (ou null) au formulaire parent.
  onChange: (audio: RecordedAudio | null) => void;
}

export function AudioRecorder({ onChange }: Props) {
  const { status, error, elapsedMs, result, start, stop, reset } =
    useAudioRecorder();

  // Synchronise le résultat avec le parent.
  useEffect(() => {
    onChange(result);
  }, [result, onChange]);

  if (status === "unsupported") {
    return (
      <div className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800">
        Votre navigateur ne prend pas en charge l&apos;enregistrement audio
        (MediaRecorder). Essayez un navigateur récent (Chrome, Firefox, Edge).
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-md border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-center gap-3">
        {status === "recording" && (
          <span className="inline-flex h-3 w-3 animate-pulse rounded-full bg-red-600" />
        )}
        <span className="font-mono text-lg tabular-nums">
          {formatDuration(elapsedMs)}
        </span>
        <span className="text-sm text-gray-500">
          {status === "recording"
            ? "Enregistrement en cours…"
            : status === "stopped"
              ? "Enregistrement terminé"
              : "Prêt"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {status !== "recording" && (
          <button
            type="button"
            onClick={start}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            {result ? "Réenregistrer" : "Démarrer l'enregistrement"}
          </button>
        )}

        {status === "recording" && (
          <button
            type="button"
            onClick={stop}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Arrêter
          </button>
        )}

        {result && status !== "recording" && (
          <button
            type="button"
            onClick={reset}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Effacer
          </button>
        )}
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      {result && (
        <div className="space-y-1">
          <p className="text-xs text-gray-500">Prévisualisation :</p>
          <audio controls src={result.url} className="w-full" />
        </div>
      )}
    </div>
  );
}
