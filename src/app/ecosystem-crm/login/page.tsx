import { LoginForm } from "@/components/crm/LoginForm";

export const dynamic = "force-dynamic";

export default function CrmLoginPage({
  searchParams,
}: {
  searchParams: { from?: string };
}) {
  return (
    <div className="py-10">
      <LoginForm from={searchParams.from ?? "/ecosystem-crm"} />
    </div>
  );
}
