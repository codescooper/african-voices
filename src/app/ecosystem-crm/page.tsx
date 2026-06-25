import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  FINDING_STATUS_LABELS,
  DETECTED_TYPE_LABELS,
} from "@/lib/crm/options";

export const dynamic = "force-dynamic";

interface StatCardProps {
  label: string;
  value: number;
  href: string;
  accent?: string;
  hint?: string;
}

function StatCard({ label, value, href, accent, hint }: StatCardProps) {
  return (
    <Link
      href={href}
      className="glass group flex flex-col gap-1 p-5 transition hover:border-white/20 hover:bg-white/[0.07]"
    >
      <span className="text-xs uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span className={`text-3xl font-bold ${accent ?? "text-slate-100"}`}>
        {value}
      </span>
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </Link>
  );
}

export default async function EcosystemCrmDashboard() {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const in7Days = new Date(startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [
    people,
    orgs,
    resources,
    datasets,
    highPeople,
    highOrgs,
    overdueTasks,
    followupsThisWeek,
    newFindings,
    recentFindings,
    overdueTaskList,
  ] = await Promise.all([
    prisma.personResource.count(),
    prisma.organization.count(),
    prisma.linguisticResource.count(),
    prisma.dataset.count(),
    prisma.personResource.count({ where: { priority: "HIGH" } }),
    prisma.organization.count({ where: { priority: "HIGH" } }),
    prisma.crmTask.count({
      where: { dueDate: { lt: now }, status: { in: ["TODO", "IN_PROGRESS"] } },
    }),
    prisma.outreachLog.count({
      where: { nextFollowUpDate: { gte: startOfToday, lte: in7Days } },
    }),
    prisma.researchFinding.count({ where: { status: "NEW" } }),
    prisma.researchFinding.findMany({
      where: { status: "NEW" },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.crmTask.findMany({
      where: { dueDate: { lt: now }, status: { in: ["TODO", "IN_PROGRESS"] } },
      orderBy: { dueDate: "asc" },
      take: 6,
    }),
  ]);

  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-100">CRM Écosystème</h1>
        <p className="text-sm text-slate-400">
          Suivi de l&apos;écosystème scientifique et institutionnel autour du
          projet — focus dioula / jula de Côte d&apos;Ivoire.
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="Personnes ressources" value={people} href="/ecosystem-crm/people" />
        <StatCard label="Organisations" value={orgs} href="/ecosystem-crm/organizations" />
        <StatCard label="Ressources linguistiques" value={resources} href="/ecosystem-crm/resources" />
        <StatCard label="Datasets" value={datasets} href="/ecosystem-crm/datasets" />
        <StatCard
          label="Contacts prioritaires"
          value={highPeople + highOrgs}
          href="/ecosystem-crm/people"
          accent="text-rose-300"
          hint="Priorité haute (personnes + orgs)"
        />
        <StatCard
          label="Tâches en retard"
          value={overdueTasks}
          href="/ecosystem-crm/tasks"
          accent={overdueTasks > 0 ? "text-amber-300" : undefined}
        />
        <StatCard
          label="Relances cette semaine"
          value={followupsThisWeek}
          href="/ecosystem-crm/outreach"
          accent={followupsThisWeek > 0 ? "text-amber-300" : undefined}
        />
        <StatCard
          label="Découvertes à valider"
          value={newFindings}
          href="/ecosystem-crm/findings"
          accent={newFindings > 0 ? "text-sky-300" : undefined}
        />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="glass p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-100">Découvertes à valider</h2>
            <Link href="/ecosystem-crm/findings" className="text-xs text-brand-light hover:underline">
              Tout voir →
            </Link>
          </div>
          {recentFindings.length === 0 ? (
            <p className="text-sm text-slate-500">
              Aucune découverte en attente. Lancez l&apos;agent de recherche.
            </p>
          ) : (
            <ul className="space-y-2">
              {recentFindings.map((f) => (
                <li key={f.id} className="text-sm">
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-white hover:underline"
                  >
                    {f.title}
                  </a>
                  <span className="ml-2 text-xs text-slate-500">
                    {DETECTED_TYPE_LABELS[
                      f.detectedType as keyof typeof DETECTED_TYPE_LABELS
                    ] ?? f.detectedType}{" "}
                    · {FINDING_STATUS_LABELS[
                      f.status as keyof typeof FINDING_STATUS_LABELS
                    ] ?? f.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-100">Tâches en retard</h2>
            <Link href="/ecosystem-crm/tasks" className="text-xs text-brand-light hover:underline">
              Tout voir →
            </Link>
          </div>
          {overdueTaskList.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune tâche en retard. 🎉</p>
          ) : (
            <ul className="space-y-2">
              {overdueTaskList.map((t) => (
                <li key={t.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-200">{t.title}</span>
                  <span className="text-xs text-amber-300">
                    {t.dueDate ? new Date(t.dueDate).toLocaleDateString("fr-FR") : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
