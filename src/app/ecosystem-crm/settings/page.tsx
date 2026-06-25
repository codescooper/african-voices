import { SettingsForm } from "@/components/crm/SettingsForm";
import { getSearchConfig, maskSecret } from "@/lib/crm/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const cfg = await getSearchConfig();
  const initial = {
    provider: cfg.provider,
    model: cfg.model,
    configured: Boolean(cfg.apiKey),
    maskedKey: maskSecret(cfg.apiKey),
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-100">Réglages</h1>
        <p className="text-sm text-slate-400">
          Configurez le fournisseur de recherche web de l&apos;agent. Avec
          Mistral, la recherche web est intégrée (connecteur web_search).
        </p>
      </div>
      <SettingsForm initial={initial} />
    </div>
  );
}
