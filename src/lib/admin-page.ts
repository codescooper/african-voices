import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CRM_COOKIE_NAME, verifySessionToken } from "@/lib/crm/auth";

// Garde serveur des pages réservées à l'équipe (défense en profondeur, en plus
// du proxy) : sans session admin valide, renvoie vers la connexion.
export async function requireAdminPage(from: string): Promise<void> {
  const ok = await verifySessionToken((await cookies()).get(CRM_COOKIE_NAME)?.value);
  if (!ok) redirect(`/ecosystem-crm/login?from=${encodeURIComponent(from)}`);
}
