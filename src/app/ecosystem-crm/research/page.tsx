import { CrmTable } from "@/components/crm/CrmTable";
import { CRM_ENTITIES_UI } from "@/lib/crm/entities.ui";
import { ResearchRunButton } from "@/components/crm/ResearchRunButton";

export const dynamic = "force-dynamic";

export default function ResearchPage() {
  const ui = CRM_ENTITIES_UI.research;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-100">{ui.title}</h1>
        <ResearchRunButton />
      </div>
      <p className="text-sm text-slate-400">
        Requêtes exécutées par l&apos;agent de recherche. Les résultats arrivent
        dans <span className="text-slate-200">Découvertes</span> au statut{" "}
        <span className="text-sky-300">Nouvelle</span>, à valider manuellement.
      </p>
      <CrmTable entityKey="research" />
    </div>
  );
}
