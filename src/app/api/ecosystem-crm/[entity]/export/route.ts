import { NextRequest } from "next/server";
import { crmExport } from "@/lib/crm/crud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { entity: string } },
) {
  return crmExport(req, params.entity);
}
