import { NextRequest, NextResponse } from "next/server";
import { CRM_COOKIE_NAME, verifySessionToken } from "@/lib/crm/auth";

// Proxy Next.js 16 (ex-« middleware »).
// Protège par le gate mot de passe toutes les pages réservées à l'équipe :
// CRM Écosystème (`/ecosystem-crm/*`), modération (`/admin/*`) et liste des
// enregistrements collectés (`/recordings`, qui expose les métadonnées des
// contributeurs et le lien d'export).
// NOTE : le `matcher` ne couvre QUE ces pages. Les routes API
// (`/api/...`) ne sont volontairement PAS interceptées ici — elles appliquent
// leur propre contrôle (`requireAdmin()` par cookie pour le CRUD/settings,
// `CRM_RESEARCH_SECRET` par Bearer pour l'endpoint de recherche déclenchable par
// un cron externe). C'est de la défense en profondeur.
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // La page de login est toujours accessible (sinon boucle de redirection).
  if (pathname === "/ecosystem-crm/login") {
    return NextResponse.next();
  }

  const token = req.cookies.get(CRM_COOKIE_NAME)?.value;
  const ok = await verifySessionToken(token);
  if (ok) return NextResponse.next();

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/ecosystem-crm/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("from", pathname + search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/ecosystem-crm/:path*", "/admin/:path*", "/recordings/:path*"],
};
