import { CrmTable } from "@/components/crm/CrmTable";
import { CRM_ENTITIES_UI } from "@/lib/crm/entities.ui";

export const dynamic = "force-dynamic";

export default function OutreachPage() {
  const ui = CRM_ENTITIES_UI.outreach;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-100">{ui.title}</h1>
      <p className="text-sm text-slate-400">
        Journal des prises de contact et des relances. Renseignez l&apos;ID de la
        personne ou de l&apos;organisation visée (visible dans sa fiche).
      </p>
      <CrmTable entityKey="outreach" />
    </div>
  );
}
