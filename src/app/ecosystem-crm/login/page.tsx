import { LoginForm } from "@/components/crm/LoginForm";

export const dynamic = "force-dynamic";

export default async function CrmLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  return (
    <div className="py-10">
      <LoginForm from={from ?? "/ecosystem-crm"} />
    </div>
  );
}
