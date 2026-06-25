import { NextRequest } from "next/server";
import { crmList, crmCreate } from "@/lib/crm/crud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { entity: string } },
) {
  return crmList(req, params.entity);
}

export async function POST(
  req: NextRequest,
  { params }: { params: { entity: string } },
) {
  return crmCreate(req, params.entity);
}
