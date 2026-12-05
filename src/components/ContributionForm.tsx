"use client";

import { useCallback, useState } from "react";
import { MicButton } from "./MicButton";
import { VoiceBars } from "./VoiceBars";
import { MetadataFields, MetadataState } from "./MetadataFields";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { contributionMetadataSchema, flattenZodErrors } from "@/lib/validation";

const EMPTY_METADATA: MetadataState = {
  pseudonym: "",
  ageRange: "",
  gender: "",
  country: "",
  region: "",
  nativeLanguage: "",
  language: "",
  transcript: "",
  consent: false,
};

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; id: string }
  | { kind: "error"; message: string };

// Bulle « assistant » façon chatbot.
function AssistantBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 animate-fade-in-up">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-sm font-bold text-white shadow-lg">
        AV
      </div>
      <div className="glass max-w-md rounded-tl-sm px-4 py-2.5 text-sm text-slate-200">
        {children}
      </div>
    </div>
  );
}

export function ContributionForm() {
  const { status, error, elapsedMs, level, result, start, stop, reset } =
    useAudioRecorder();
  const [meta, setMeta] = useState<MetadataState>(EMPTY_METADATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submit, setSubmit] = useState<SubmitState>({ kind: "idle" });

  const patchMeta = useCallback((patch: Partial<MetadataState>) => {
    setMeta((m) => ({ ...m, ...patch }));
  }, []);

  const resetAll = () => {
    reset();
    setMeta(EMPTY_METADATA);
    setErrors({});
    setSubmit({ kind: "idle" });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    if (!result) {
      setErrors({ _audio: "Veuillez d'abord enregistrer un audio." });
      return;
    }

    const candidate = { ...meta, durationMs: result.durationMs };
    const parsed = contributionMetadataSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }

    setSubmit({ kind: "submitting" });
    try {
      const fd = new FormData();
      fd.append("metadata", JSON.stringify(parsed.data));
      const ext = result.mimeType.includes("ogg")
        ? "ogg"
        : result.mimeType.includes("mp4")
          ? "m4a"
          : "webm";
      fd.append("audio", result.blob, `recording.${ext}`);

      const res = await fetch("/api/contributions", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setSubmit({ kind: "error", message: data.error || "Échec de l'envoi." });
        return;
      }
      setSubmit({ kind: "success", id: data.id });
    } catch (err) {
      console.error(err);
      setSubmit({
        kind: "error",
        message: "Erreur réseau. Vérifiez votre connexion et réessayez.",
      });
    }
  }

  // Écran de succès, façon message de confirmation.
  if (submit.kind === "success") {
    return (
      <div className="space-y-6">
        <AssistantBubble>
          Merci infiniment 🙏 Votre voix a bien été enregistrée et rejoint le
          jeu de données AfricanVoices.
        </AssistantBubble>
        <div className="glass animate-fade-in-up space-y-4 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none">
              <path
                d="m5 13 4 4L19 7"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="text-xs text-slate-400">Référence : {submit.id}</p>
          <p className="text-xs text-slate-400">
            Gardez cette référence : elle vous permet de demander le retrait de
            votre enregistrement (voir{" "}
            <a href="/consentement" className="underline underline-offset-2">
              la note de consentement
            </a>
            ).
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:brightness-110"
          >
            Ajouter une autre contribution
          </button>
        </div>
      </div>
    );
  }

  const assistantMsg =
    status === "unsupported"
      ? "Votre navigateur ne prend pas en charge l'enregistrement audio. Essayez Chrome, Firefox ou Edge récents."
      : status === "recording"
        ? "Je vous écoute… parlez clairement 🎙️"
        : result
          ? "Parfait ✨ Réécoutez-vous, puis complétez votre profil ci-dessous."
          : "Bonjour 👋 Appuyez sur le micro et lisez une phrase dans votre langue.";

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <AssistantBubble>{assistantMsg}</AssistantBubble>

      {/* ── Centre de scène : le micro ── */}
      <div className="flex flex-col items-center gap-5 py-2">
        <MicButton
          status={status}
          elapsedMs={elapsedMs}
          level={level}
          onStart={start}
          onStop={stop}
        />
        <VoiceBars level={level} active={status === "recording"} />

        {status !== "recording" && (
          <p className="text-sm text-slate-400">
            {result ? "Enregistrement prêt" : "Touchez le micro pour commencer"}
          </p>
        )}

        {error && <p className="text-sm text-rose-400">{error}</p>}
        {errors._audio && <p className="text-sm text-rose-400">{errors._audio}</p>}

        {/* Lecteur + ré-enregistrement */}
        {result && status !== "recording" && (
          <div className="glass flex w-full max-w-md animate-fade-in-up flex-col gap-3 p-4">
            <audio controls src={result.url} className="w-full" />
            <button
              type="button"
              onClick={resetAll}
              className="self-start text-xs text-slate-400 transition hover:text-slate-200"
            >
              ↺ Recommencer l&apos;enregistrement
            </button>
          </div>
        )}
      </div>

      {/* ── Métadonnées : révélées une fois l'audio capturé ── */}
      {result && (
        <div className="glass animate-fade-in-up space-y-5 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            Votre profil
          </h2>
          <MetadataFields values={meta} errors={errors} onChange={patchMeta} />

          {submit.kind === "error" && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
              {submit.message}
            </div>
          )}

          <div className="flex items-center gap-4 pt-1">
            <button
              type="submit"
              disabled={submit.kind === "submitting"}
              className="rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submit.kind === "submitting" ? "Envoi…" : "Soumettre ma voix"}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="text-sm text-slate-400 transition hover:text-slate-200"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
