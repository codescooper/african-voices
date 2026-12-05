"use client";

import { CONTRIBUTOR_AGE_RANGES, COUNTRIES, GENDERS, LANGUAGES } from "@/lib/constants";

export interface MetadataState {
  pseudonym: string;
  ageRange: string;
  gender: string;
  country: string;
  region: string;
  nativeLanguage: string;
  language: string;
  transcript: string;
  consent: boolean;
}

interface Props {
  values: MetadataState;
  errors: Record<string, string>;
  onChange: (patch: Partial<MetadataState>) => void;
}

function Field({
  label,
  htmlFor,
  error,
  children,
  required,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-medium text-slate-300">
        {label} {required && <span className="text-rose-400">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}

export function MetadataFields({ values, errors, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Pseudonyme" htmlFor="pseudonym" error={errors.pseudonym} required>
        <input
          id="pseudonym"
          type="text"
          className="field-input"
          value={values.pseudonym}
          onChange={(e) => onChange({ pseudonym: e.target.value })}
          placeholder="ex : Aïcha_237"
        />
      </Field>

      <Field label="Tranche d'âge" htmlFor="ageRange" error={errors.ageRange} required>
        <select
          id="ageRange"
          className="field-input"
          value={values.ageRange}
          onChange={(e) => onChange({ ageRange: e.target.value })}
        >
          <option value="">— Sélectionner —</option>
          {CONTRIBUTOR_AGE_RANGES.map((a) => (
            <option key={a.value} value={a.value} className="bg-slate-800">
              {a.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Genre" htmlFor="gender" error={errors.gender} required>
        <select
          id="gender"
          className="field-input"
          value={values.gender}
          onChange={(e) => onChange({ gender: e.target.value })}
        >
          <option value="">— Sélectionner —</option>
          {GENDERS.map((g) => (
            <option key={g.value} value={g.value} className="bg-slate-800">
              {g.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Pays" htmlFor="country" error={errors.country} required>
        <select
          id="country"
          className="field-input"
          value={values.country}
          onChange={(e) => onChange({ country: e.target.value })}
        >
          <option value="">— Sélectionner —</option>
          {COUNTRIES.map((c) => (
            <option key={c.value} value={c.value} className="bg-slate-800">
              {c.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Région / Ville" htmlFor="region" error={errors.region}>
        <input
          id="region"
          type="text"
          className="field-input"
          value={values.region}
          onChange={(e) => onChange({ region: e.target.value })}
          placeholder="ex : Douala"
        />
      </Field>

      <Field
        label="Langue maternelle"
        htmlFor="nativeLanguage"
        error={errors.nativeLanguage}
        required
      >
        <input
          id="nativeLanguage"
          type="text"
          list="lang-list"
          className="field-input"
          value={values.nativeLanguage}
          onChange={(e) => onChange({ nativeLanguage: e.target.value })}
          placeholder="ex : Wolof"
        />
      </Field>

      <Field
        label="Langue parlée dans l'audio"
        htmlFor="language"
        error={errors.language}
        required
      >
        <input
          id="language"
          type="text"
          list="lang-list"
          className="field-input"
          value={values.language}
          onChange={(e) => onChange({ language: e.target.value })}
          placeholder="ex : Wolof"
        />
      </Field>

      <datalist id="lang-list">
        {LANGUAGES.map((l) => (
          <option key={l} value={l} />
        ))}
      </datalist>

      <div className="sm:col-span-2">
        <Field
          label="Transcription / texte lu (facultatif)"
          htmlFor="transcript"
          error={errors.transcript}
        >
          <textarea
            id="transcript"
            rows={3}
            className="field-input resize-none"
            value={values.transcript}
            onChange={(e) => onChange({ transcript: e.target.value })}
            placeholder="Texte prononcé dans l'enregistrement, si disponible."
          />
        </Field>
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm text-slate-300">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-white/20 bg-transparent text-brand focus:ring-brand"
            checked={values.consent}
            onChange={(e) => onChange({ consent: e.target.checked })}
          />
          <span>
            J&apos;ai 18 ans ou plus. J&apos;ai lu{" "}
            <a
              href="/consentement"
              target="_blank"
              rel="noopener"
              className="font-medium text-amber-300 underline underline-offset-2"
            >
              la note de consentement
            </a>{" "}
            et j&apos;accepte que ma voix et ces informations soient publiées
            dans un jeu de données ouvert (licence CC BY 4.0), sans mon nom
            réel.{" "}
            <span className="text-rose-400">*</span>
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1 text-xs text-rose-400">{errors.consent}</p>
        )}
      </div>
    </div>
  );
}
