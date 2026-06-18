"use client";

import { RecorderStatus } from "@/hooks/useAudioRecorder";

function formatDuration(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const MicIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10" aria-hidden>
    <path
      d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Z"
      fill="currentColor"
    />
    <path
      d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const StopIcon = () => (
  <svg viewBox="0 0 24 24" className="h-9 w-9" aria-hidden>
    <rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor" />
  </svg>
);

interface Props {
  status: RecorderStatus;
  elapsedMs: number;
  level: number;
  onStart: () => void;
  onStop: () => void;
}

// Bouton micro circulaire central, animé : anneaux pulsés + « respiration »
// au rythme de la voix pendant l'enregistrement.
export function MicButton({ status, elapsedMs, level, onStart, onStop }: Props) {
  const recording = status === "recording";
  const scale = recording ? 1 + Math.min(0.18, level * 0.25) : 1;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex h-44 w-44 items-center justify-center">
        {/* Anneaux pulsés pendant l'enregistrement */}
        {recording && (
          <>
            <span className="absolute h-28 w-28 rounded-full bg-rose-500/30 animate-pulse-ring" />
            <span
              className="absolute h-28 w-28 rounded-full bg-amber-400/30 animate-pulse-ring"
              style={{ animationDelay: "0.6s" }}
            />
            <span
              className="absolute h-28 w-28 rounded-full bg-rose-400/20 animate-pulse-ring"
              style={{ animationDelay: "1.2s" }}
            />
          </>
        )}

        {/* Halo statique */}
        <span className="absolute h-36 w-36 rounded-full bg-brand/20 blur-2xl" />

        <button
          type="button"
          onClick={recording ? onStop : onStart}
          aria-label={recording ? "Arrêter l'enregistrement" : "Démarrer l'enregistrement"}
          style={{ transform: `scale(${scale})` }}
          className={`relative z-10 flex h-28 w-28 items-center justify-center rounded-full text-white shadow-xl transition-transform duration-75 ${
            recording
              ? "bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/40"
              : "bg-gradient-to-br from-amber-400 to-rose-500 shadow-amber-500/40 hover:scale-105"
          }`}
        >
          {recording ? <StopIcon /> : <MicIcon />}
        </button>
      </div>

      <div className="font-mono text-2xl tabular-nums text-slate-200">
        {formatDuration(elapsedMs)}
      </div>
    </div>
  );
}
