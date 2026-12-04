"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Destinations autorisées après connexion (chemins internes protégés uniquement,
// jamais une URL externe ni `//hote` : évite la redirection ouverte).
const SAFE_PREFIXES = ["/ecosystem-crm", "/admin", "/recordings"];
function isSafeDest(from: string | undefined): from is string {
  if (!from || from.startsWith("//") || from.includes("\\")) return false;
  return SAFE_PREFIXES.some((p) => from.startsWith(p));
}

export function LoginForm({ from }: { from: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Connexion impossible.");
        return;
      }
      // Redirige vers la page demandée (ou le dashboard) une fois connecté.
      const dest = isSafeDest(from) ? from : "/ecosystem-crm";
      router.replace(dest);
      router.refresh();
    } catch {
      setError("Erreur réseau.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="glass mx-auto max-w-sm space-y-4 p-6">
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-slate-100">CRM Écosystème</h1>
        <p className="text-sm text-slate-400">
          Espace réservé. Saisissez le mot de passe administrateur.
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm text-slate-300">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="field-input"
          placeholder="••••••••"
        />
      </div>
      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy || password.length === 0}
        className="w-full rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
