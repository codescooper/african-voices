"use client";

import { useEffect, useRef, useState } from "react";

export function TemplateCard({
  title,
  subject,
  body,
}: {
  title: string;
  subject: string;
  body: string;
}) {
  const [copied, setCopied] = useState<"subject" | "body" | "all" | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  async function copy(text: string, which: "subject" | "body" | "all") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(null), 1800);
    } catch {
      /* clipboard indisponible — silencieux */
    }
  }

  return (
    <div className="glass space-y-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-slate-100">{title}</h2>
        <button
          type="button"
          onClick={() => copy(`Objet : ${subject}\n\n${body}`, "all")}
          className="rounded-lg bg-brand/15 px-3 py-1.5 text-xs font-medium text-brand-light transition hover:bg-brand/25"
        >
          {copied === "all" ? "Copié ✓" : "Copier tout"}
        </button>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-slate-400">
            Objet
          </span>
          <button
            type="button"
            onClick={() => copy(subject, "subject")}
            className="text-xs text-slate-400 transition hover:text-white"
          >
            {copied === "subject" ? "Copié ✓" : "Copier"}
          </button>
        </div>
        <p className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200">
          {subject}
        </p>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-slate-400">
            Message
          </span>
          <button
            type="button"
            onClick={() => copy(body, "body")}
            className="text-xs text-slate-400 transition hover:text-white"
          >
            {copied === "body" ? "Copié ✓" : "Copier"}
          </button>
        </div>
        <pre className="whitespace-pre-wrap rounded-lg border border-white/10 bg-white/5 px-3 py-2 font-sans text-sm text-slate-200">
          {body}
        </pre>
      </div>
    </div>
  );
}
