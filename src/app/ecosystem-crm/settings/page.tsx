import { SettingsForm } from "@/components/crm/SettingsForm";
import { getSearchConfig, getProviderKeyStatuses } from "@/lib/crm/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [cfg, keys] = await Promise.all([
    getSearchConfig(),
    getProviderKeyStatuses(),
  ]);

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-100">Réglages</h1>
        <p className="text-sm text-slate-400">
          Configurez le fournisseur de recherche web de l&apos;agent. Les clés de
          Mistral, Tavily et Brave sont mémorisées séparément : basculez de
          fournisseur sans recoller la clé.
        </p>
      </div>
      <SettingsForm
        initial={{ provider: cfg.provider, model: cfg.model, keys }}
      />
    </div>
  );
}
