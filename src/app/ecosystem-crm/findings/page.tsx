import { FindingsManager } from "@/components/crm/FindingsManager";

export const dynamic = "force-dynamic";

export default function FindingsPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-100">Découvertes web</h1>
        <p className="text-sm text-slate-400">
          Résultats bruts de l&apos;agent de recherche. Rien n&apos;est validé
          automatiquement : examinez chaque découverte, puis importez-la dans le
          CRM ou rejetez-la.
        </p>
      </div>
      <FindingsManager />
    </div>
  );
}
