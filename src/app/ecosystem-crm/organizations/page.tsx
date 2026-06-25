import { CrmTable } from "@/components/crm/CrmTable";
import { CRM_ENTITIES_UI } from "@/lib/crm/entities.ui";

export const dynamic = "force-dynamic";

export default function OrganizationsPage() {
  const ui = CRM_ENTITIES_UI.organizations;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-100">{ui.title}</h1>
      <CrmTable entityKey="organizations" />
    </div>
  );
}
