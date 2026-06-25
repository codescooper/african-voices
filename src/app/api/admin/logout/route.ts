import { NextResponse } from "next/server";
import { CRM_COOKIE_NAME } from "@/lib/crm/auth";

export const runtime = "nodejs";

// POST /api/admin/logout — efface le cookie de session.
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(CRM_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  return res;
}
