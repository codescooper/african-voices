"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getEntityUi, type CrmColumn } from "@/lib/crm/entities.ui";
import { CrmFormModal, type FormValues, type SubmitResult } from "./CrmFormModal";

type Row = Record<string, unknown>;

function formatDate(v: unknown, withTime = false): string {
  if (!v) return "—";
  const d = new Date(v as string);
  if (Number.isNaN(d.getTime())) return "—";
  if (withTime) {
    return `${d.toLocaleDateString("fr-FR")} ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  }
  // Colonnes « jour seul » : afficher en UTC (les dates sont stockées à minuit
  // UTC) pour éviter un décalage d'un jour dans les fuseaux à offset négatif.
  return d.toLocaleDateString("fr-FR", { timeZone: "UTC" });
}

function Cell({ col, row }: { col: CrmColumn; row: Row }) {
  const value = row[col.key];

  if (value === null || value === undefined || value === "") {
    if (col.kind === "bool") return <span className="text-slate-500">—</span>;
    return <span className="text-slate-600">—</span>;
  }

  switch (col.kind) {
    case "badge": {
      const badge = col.badges?.[String(value)];
      return badge ? (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge.classes}`}>
          {badge.label}
        </span>
      ) : (
        <span>{String(value)}</span>
      );
    }
    case "label":
      return <span>{col.labels?.[String(value)] ?? String(value)}</span>;
    case "date":
      return <span className="text-slate-300">{formatDate(value)}</span>;
    case "datetime":
      return <span className="text-slate-300">{formatDate(value, true)}</span>;
    case "bool":
      return value ? (
        <span className="text-emerald-400">✓</span>
      ) : (
        <span className="text-slate-500">—</span>
      );
    case "link":
      return (
        <a
          href={String(value)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-light underline-offset-2 hover:underline"
        >
          Ouvrir ↗
        </a>
      );
    case "email":
      return (
        <a href={`mailto:${value}`} className="text-brand-light hover:underline">
          {String(value)}
        </a>
      );
    default: {
      const text = String(value);
      return (
        <span
          className={col.truncate ? "block max-w-[18rem] truncate" : undefined}
          title={col.truncate ? text : undefined}
        >
          {text}
        </span>
      );
    }
  }
}

export function CrmTable({ entityKey }: { entityKey: string }) {
  const ui = getEntityUi(entityKey);
  const router = useRouter();

  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sort, setSort] = useState<{ field: string; order: "asc" | "desc" }>(
    ui?.defaultSort ?? { field: "createdAt", order: "desc" },
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Debounce de la recherche.
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [search]);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("pageSize", String(pageSize));
    p.set("sort", sort.field);
    p.set("order", sort.order);
    if (debounced.trim()) p.set("q", debounced.trim());
    for (const [k, v] of Object.entries(filters)) if (v) p.set(k, v);
    return p.toString();
  }, [page, pageSize, sort, debounced, filters]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/ecosystem-crm/${entityKey}?${queryString}`);
      if (res.status === 401) {
        router.push("/ecosystem-crm/login");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Chargement impossible.");
        return;
      }
      const data = await res.json();
      const items = data.items ?? [];
      // Page devenue vide (ex. dernier élément supprimé sur la dernière page) :
      // revenir à la page précédente plutôt que d'afficher « Aucun résultat ».
      if (items.length === 0 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
        return;
      }
      setRows(items);
      setTotal(data.total ?? 0);
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  }, [entityKey, queryString, router, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (!ui) {
    return <p className="text-rose-400">Entité inconnue : {entityKey}</p>;
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function toggleSort(key: string) {
    setSort((s) =>
      s.field === key
        ? { field: key, order: s.order === "asc" ? "desc" : "asc" }
        : { field: key, order: "asc" },
    );
    setPage(1);
  }

  async function submitForm(vals: FormValues): Promise<SubmitResult> {
    const isNew = editing === "new";
    const id = isNew ? null : (editing as Row)?.id;
    const url = isNew
      ? `/api/ecosystem-crm/${entityKey}`
      : `/api/ecosystem-crm/${entityKey}/${id}`;
    const res = await fetch(url, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vals),
    });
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

  async function remove(id: string) {
    if (!window.confirm("Supprimer définitivement cet élément ?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/ecosystem-crm/${entityKey}/${id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        router.push("/ecosystem-crm/login");
        return;
      }
      if (res.ok) await fetchData();
      else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Suppression impossible.");
      }
    } finally {
      setDeletingId(null);
    }
  }

  const exportUrl = `/api/ecosystem-crm/${entityKey}/export?${queryString}`;

  return (
    <div className="space-y-4">
      {/* Barre d'outils */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={ui.searchPlaceholder}
          className="field-input min-w-[200px] flex-1"
        />
        {ui.filters.map((f) => (
          <select
            key={f.key}
            value={filters[f.key] ?? ""}
            onChange={(e) => {
              setFilters((prev) => ({ ...prev, [f.key]: e.target.value }));
              setPage(1);
            }}
            className="field-input w-auto"
          >
            <option value="">{f.label} : tous</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ))}
        <a
          href={exportUrl}
          className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5"
        >
          ⬇ CSV
        </a>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 px-3 py-2 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
        >
          + Nouveau
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          {error}
        </p>
      )}

      {/* Tableau */}
      <div className="glass overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              {ui.columns.map((col) => {
                const sortable = col.kind !== "link";
                const active = sort.field === col.key;
                return (
                  <th key={col.key} className="px-4 py-3 font-medium">
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className="flex items-center gap-1 transition hover:text-white"
                      >
                        {col.label}
                        <span className="text-[10px]">
                          {active ? (sort.order === "asc" ? "▲" : "▼") : "↕"}
                        </span>
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td
                  colSpan={ui.columns.length + 1}
                  className="px-4 py-10 text-center text-slate-400"
                >
                  Chargement…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={ui.columns.length + 1}
                  className="px-4 py-10 text-center text-slate-400"
                >
                  Aucun résultat.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={String(row.id)} className="transition hover:bg-white/5">
                  {ui.columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 align-top text-slate-200">
                      <Cell col={col} row={row} />
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setEditing(row)}
                      className="rounded px-2 py-1 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      Éditer
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(String(row.id))}
                      disabled={deletingId === String(row.id)}
                      className="rounded px-2 py-1 text-xs text-rose-300 transition hover:bg-rose-500/15 disabled:opacity-50"
                    >
                      Suppr.
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>
          {total} élément{total > 1 ? "s" : ""}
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

      {editing && (
        <CrmFormModal
          title={
            editing === "new"
              ? `Nouveau · ${ui.singular}`
              : `Modifier · ${ui.singular}`
          }
          fields={ui.fields}
          initial={editing === "new" ? undefined : (editing as Row)}
          onSubmit={submitForm}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
