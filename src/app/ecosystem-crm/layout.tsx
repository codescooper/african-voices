import { CrmNav } from "@/components/crm/CrmNav";

export default function EcosystemCrmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <CrmNav />
      {children}
    </div>
  );
}
