"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const TABS = [
  { href: "/ecosystem-crm", label: "Tableau de bord", exact: true },
  { href: "/ecosystem-crm/people", label: "Personnes" },
  { href: "/ecosystem-crm/organizations", label: "Organisations" },
  { href: "/ecosystem-crm/resources", label: "Ressources" },
  { href: "/ecosystem-crm/datasets", label: "Datasets" },
  { href: "/ecosystem-crm/outreach", label: "Contacts" },
  { href: "/ecosystem-crm/tasks", label: "Tâches" },
  { href: "/ecosystem-crm/research", label: "Recherche" },
  { href: "/ecosystem-crm/findings", label: "Découvertes" },
  { href: "/ecosystem-crm/templates", label: "Templates" },
  { href: "/ecosystem-crm/settings", label: "Réglages" },
  { href: "/recordings", label: "Enregistrements" },
  { href: "/admin/transcriptions", label: "Modération" },
];

export function CrmNav() {
  const pathname = usePathname();
  const router = useRouter();

  // Pas de navigation sur la page de connexion.
  if (pathname === "/ecosystem-crm/login") return null;

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  async function logout() {
    // Redirige toujours, même si l'appel réseau échoue.
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/ecosystem-crm/login");
      router.refresh();
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-center gap-1.5 border-b border-white/10 pb-3">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`rounded-lg px-3 py-1.5 text-sm transition ${
            isActive(t.href, t.exact)
              ? "bg-brand/15 text-brand-light"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          {t.label}
        </Link>
      ))}
      <button
        type="button"
        onClick={logout}
        className="ml-auto rounded-lg px-3 py-1.5 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
      >
        Déconnexion
      </button>
    </div>
  );
}
