"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CRM_ENTITIES_UI,
  type CrmField,
} from "@/lib/crm/entities.ui";
import {
  FINDING_STATUS_BADGES,
  FINDING_STATUS_VALUES,
  FINDING_STATUS_LABELS,
  DETECTED_TYPE_LABELS,
} from "@/lib/crm/options";
import { CrmFormModal, type FormValues, type SubmitResult } from "./CrmFormModal";

interface Finding {
  id: string;
  title: string;
  url: string;
  snippet: string | null;
  sourceName: string | null;
  detectedType: string;
  relevanceScore: number;
  status: string;
  notes: string | null;
  importedType: string | null;
}

type ImportAs = "PERSON" | "ORGANIZATION" | "RESOURCE" | "DATASET";

const IMPORT_TARGETS: { as: ImportAs; key: string; label: string }[] = [
  { as: "PERSON", key: "people", label: "Personne" },
  { as: "ORGANIZATION", key: "organizations", label: "Organisation" },
  { as: "RESOURCE", key: "resources", label: "Ressource" },
  { as: "DATASET", key: "datasets", label: "Dataset" },
];

// Préremplit le formulaire de l'entité cible à partir d'une découverte.
// On conserve toujours l'URL et la source (sourceUrl / sourceNotes).
function prefill(target: string, f: Finding): Record<string, unknown> {
  const base = {
    sourceUrl: f.url,
    sourceNotes: f.sourceName ?? "",
    notes: f.snippet ?? "",
  };
  switch (target) {
    case "people":
      return { ...base, fullName: f.title };
    case "organizations":
      return { ...base, name: f.title, relevance: f.snippet ?? "" };
    case "resources":
      return {
        title: f.title,
        url: f.url,
        source: f.sourceName ?? "",
        relevance: f.snippet ?? "",
        notes: f.snippet ?? "",
      };
    case "datasets":
      return {
        name: f.title,
        url: f.url,
        source: f.sourceName ?? "",
        notes: f.snippet ?? "",
      };
    default:
      return base;
  }
}

export function FindingsManager() {
  const router = useRouter();
  const [items, setItems] = useState<Finding[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [status, setStatus] = useState("NEW");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState<{
    finding: Finding;
    target: { as: ImportAs; key: string; label: string };
  } | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Ferme le menu « Importer » au clic en dehors (et à Échap).
  useEffect(() => {
    if (!menuFor) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuFor(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuFor(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuFor]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const p = new URLSearchParams();
      p.set("page", String(page));
      p.set("pageSize", String(pageSize));
      p.set("sort", "createdAt");
      p.set("order", "desc");
      if (status) p.set("status", status);
      if (search.trim()) p.set("q", search.trim());
      const res = await fetch(`/api/ecosystem-crm/findings?${p.toString()}`);
      if (res.status === 401) {
        router.push("/ecosystem-crm/login");
        return;
      }
      if (!res.ok) {
        setError("Chargement impossible.");
        return;
      }
      const data = await res.json();
      setItems(data.items ?? []);
      setTotal(data.total ?? 0);
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  }, [page, status, search, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Change le statut d'une découverte (revue / rejet) via le PATCH générique.
  async function changeStatus(f: Finding, next: string) {
    setError(null);
    const res = await fetch(`/api/ecosystem-crm/findings/${f.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: f.title,
        url: f.url,
        snippet: f.snippet ?? "",
        sourceName: f.sourceName ?? "",
        detectedType: f.detectedType,
        relevanceScore: f.relevanceScore,
        status: next,
        notes: f.notes ?? "",
      }),
    });
    if (res.status === 401) {
      router.push("/ecosystem-crm/login");
      return;
    }
    if (res.ok) await fetchData();
    else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Action impossible.");
    }
  }

  async function submitImport(vals: FormValues): Promise<SubmitResult> {
    if (!importing) return { ok: false };
    const res = await fetch(
      `/api/ecosystem-crm/findings/${importing.finding.id}/import`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ importAs: importing.target.as, data: vals }),
      },
    );
    if (res.status === 401) {
      router.push("/ecosystem-crm/login");
      return { ok: false, error: "Session expirée." };
    }
    if (res.ok) {
      await fetchData();
      return { ok: true };
    }
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: data.error, fieldErrors: data.fields };
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Titre, URL, source…"
          className="field-input min-w-[200px] flex-1"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="field-input w-auto"
        >
          <option value="">Tous les statuts</option>
          {FINDING_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>
              {FINDING_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <a
          href={`/api/ecosystem-crm/findings/export?status=${status}`}
          className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5"
        >
          ⬇ CSV
        </a>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          {error}
        </p>
      )}

      {loading ? (
        <p className="glass p-10 text-center text-sm text-slate-400">Chargement…</p>
      ) : items.length === 0 ? (
        <p className="glass p-10 text-center text-sm text-slate-400">
          Aucune découverte. Lancez l&apos;agent de recherche depuis l&apos;onglet
          Recherche.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((f) => {
            const badge = FINDING_STATUS_BADGES[
              f.status as keyof typeof FINDING_STATUS_BADGES
            ];
            const imported = f.status === "IMPORTED";
            return (
              <div key={f.id} className="glass space-y-2 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-slate-100 hover:text-white hover:underline"
                    >
                      {f.title}
                    </a>
                    <p className="truncate text-xs text-slate-500">{f.url}</p>
                  </div>
                  {badge && (
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${badge.classes}`}>
                      {badge.label}
                    </span>
                  )}
                </div>

                {f.snippet && (
                  <p className="text-sm text-slate-300">{f.snippet}</p>
                )}

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span>
                    Type :{" "}
                    {DETECTED_TYPE_LABELS[
                      f.detectedType as keyof typeof DETECTED_TYPE_LABELS
                    ] ?? f.detectedType}
                  </span>
                  {f.sourceName && <span>Source : {f.sourceName}</span>}
                  <span>Score : {f.relevanceScore}</span>
                </div>

                {/* Avertissement : donnée non validée */}
                {!imported && (
                  <p className="text-[11px] text-amber-400/80">
                    ⚠️ Découverte web non vérifiée — à valider avant tout usage.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {imported ? (
                    <span className="text-xs text-emerald-300">
                      ✓ Importée{f.importedType ? ` (${f.importedType})` : ""}
                    </span>
                  ) : (
                    <>
                      <div
                        className="relative"
                        ref={menuFor === f.id ? menuRef : undefined}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setMenuFor(menuFor === f.id ? null : f.id)
                          }
                          className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/30"
                        >
                          Importer ▾
                        </button>
                        {menuFor === f.id && (
                          <div className="absolute z-10 mt-1 w-44 overflow-hidden rounded-lg border border-white/10 bg-[#0d1426] shadow-xl">
                            {IMPORT_TARGETS.map((t) => (
                              <button
                                key={t.as}
                                type="button"
                                onClick={() => {
                                  setImporting({ finding: f, target: t });
                                  setMenuFor(null);
                                }}
                                className="block w-full px-3 py-2 text-left text-xs text-slate-200 transition hover:bg-white/5"
                              >
                                Comme {t.label.toLowerCase()}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      {f.status === "NEW" && (
                        <button
                          type="button"
                          onClick={() => changeStatus(f, "REVIEWED")}
                          className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10"
                        >
                          Marquer revu
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => changeStatus(f, "REJECTED")}
                        className="rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs text-rose-300 transition hover:bg-rose-500/25"
                      >
                        Rejeter
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>
          {total} découverte{total > 1 ? "s" : ""}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-lg border border-white/10 px-3 py-1.5 transition hover:bg-white/5 disabled:opacity-40"
          >
            ← Précédent
          </button>
          <span>
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="rounded-lg border border-white/10 px-3 py-1.5 transition hover:bg-white/5 disabled:opacity-40"
          >
            Suivant →
          </button>
        </div>
      </div>

      {importing && (
        <CrmFormModal
          title={`Importer comme ${importing.target.label.toLowerCase()}`}
          fields={
            (CRM_ENTITIES_UI[importing.target.key]?.fields ?? []) as CrmField[]
          }
          initial={prefill(importing.target.key, importing.finding)}
          submitLabel="Importer"
          onSubmit={submitImport}
          onClose={() => setImporting(null)}
        />
      )}
    </div>
  );
}
