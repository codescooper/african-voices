import { RecordingsList } from "@/components/RecordingsList";
import { requireAdminPage } from "@/lib/admin-page";

export const dynamic = "force-dynamic";

export default async function RecordingsPage() {
  await requireAdminPage("/recordings");
  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-slate-100">
            Enregistrements collectés
          </h1>
          <p className="text-sm text-slate-400">
            Les 100 contributions les plus récentes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/export"
            title="Tout, avec pseudonymes : usage interne à l'équipe"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            ⬇ Export interne
          </a>
          <a
            href="/api/export?public=1"
            title="Enregistrements validés et consentis, sans pseudonyme : version publiable"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:brightness-110"
          >
            ⬇ Dataset publiable
          </a>
        </div>
      </section>

      <RecordingsList />
    </div>
  );
}
