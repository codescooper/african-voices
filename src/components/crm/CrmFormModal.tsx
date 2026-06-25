"use client";

import { useEffect, useMemo, useState } from "react";
import type { CrmField } from "@/lib/crm/entities.ui";

export type FormValues = Record<string, string | boolean>;

export interface SubmitResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

function toDateInput(v: unknown): string {
  if (!v) return "";
  const d = new Date(v as string);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function buildInitialState(
  fields: CrmField[],
  initial?: Record<string, unknown>,
): FormValues {
  const state: FormValues = {};
  for (const f of fields) {
    const raw = initial ? initial[f.name] : undefined;
    if (f.type === "checkbox") {
      state[f.name] =
        typeof raw === "boolean" ? raw : Boolean(f.defaultValue ?? false);
    } else if (f.type === "date") {
      state[f.name] = raw ? toDateInput(raw) : "";
    } else if (raw === null || raw === undefined) {
      state[f.name] = f.defaultValue !== undefined ? String(f.defaultValue) : "";
    } else {
      state[f.name] = String(raw);
    }
  }
  return state;
}

export function CrmFormModal({
  title,
  fields,
  initial,
  submitLabel = "Enregistrer",
  onSubmit,
  onClose,
}: {
  title: string;
  fields: CrmField[];
  initial?: Record<string, unknown>;
  submitLabel?: string;
  onSubmit: (values: FormValues) => Promise<SubmitResult>;
  onClose: () => void;
}) {
  const [values, setValues] = useState<FormValues>(() =>
    buildInitialState(fields, initial),
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Ferme la modale avec Échap.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (name: string, value: string | boolean) =>
    setValues((v) => ({ ...v, [name]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    setFieldErrors({});
    try {
      const res = await onSubmit(values);
      if (res.ok) {
        onClose();
        return;
      }
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      setFormError(res.error ?? "Validation échouée.");
    } catch {
      setFormError("Erreur réseau.");
    } finally {
      setBusy(false);
    }
  }

  const gridFields = useMemo(() => fields, [fields]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="glass my-8 w-full max-w-2xl p-6"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-400 transition hover:bg-white/5 hover:text-white"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {gridFields.map((f) => {
              const err = fieldErrors[f.name];
              const span =
                f.fullWidth || f.type === "textarea" ? "sm:col-span-2" : "";
              return (
                <div key={f.name} className={`space-y-1 ${span}`}>
                  {f.type !== "checkbox" && (
                    <label
                      htmlFor={`f-${f.name}`}
                      className="text-xs font-medium text-slate-300"
                    >
                      {f.label}
                      {f.required && <span className="text-rose-400"> *</span>}
                    </label>
                  )}

                  {f.type === "textarea" ? (
                    <textarea
                      id={`f-${f.name}`}
                      value={String(values[f.name] ?? "")}
                      onChange={(e) => set(f.name, e.target.value)}
                      rows={3}
                      placeholder={f.placeholder}
                      className="field-input resize-y"
                    />
                  ) : f.type === "select" ? (
                    <select
                      id={`f-${f.name}`}
                      value={String(values[f.name] ?? "")}
                      onChange={(e) => set(f.name, e.target.value)}
                      className="field-input"
                    >
                      {f.allowEmpty && <option value="">—</option>}
                      {f.options?.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "checkbox" ? (
                    <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-slate-200">
                      <input
                        id={`f-${f.name}`}
                        type="checkbox"
                        checked={Boolean(values[f.name])}
                        onChange={(e) => set(f.name, e.target.checked)}
                        className="h-4 w-4 rounded border-white/20 bg-white/5"
                      />
                      {f.label}
                    </label>
                  ) : (
                    <input
                      id={`f-${f.name}`}
                      type={
                        f.type === "number"
                          ? "number"
                          : f.type === "date"
                            ? "date"
                            : f.type === "email"
                              ? "email"
                              : f.type === "tel"
                                ? "tel"
                                : f.type === "url"
                                  ? "url"
                                  : "text"
                      }
                      value={String(values[f.name] ?? "")}
                      onChange={(e) => set(f.name, e.target.value)}
                      placeholder={f.placeholder}
                      className="field-input"
                    />
                  )}

                  {f.help && !err && (
                    <p className="text-[11px] text-slate-500">{f.help}</p>
                  )}
                  {err && <p className="text-[11px] text-rose-400">{err}</p>}
                </div>
              );
            })}
          </div>

          {formError && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "Enregistrement…" : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
