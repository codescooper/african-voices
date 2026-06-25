import { NextRequest } from "next/server";
import { crmGet, crmUpdate, crmDelete } from "@/lib/crm/crud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { entity: string; id: string } },
) {
  return crmGet(req, params.entity, params.id);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { entity: string; id: string } },
) {
  return crmUpdate(req, params.entity, params.id);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { entity: string; id: string } },
) {
  return crmDelete(req, params.entity, params.id);
}
