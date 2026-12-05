import { NextRequest } from "next/server";
import { crmList, crmCreate } from "@/lib/crm/crud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params: paramsPromise }: { params: Promise<{ entity: string }> },
) {
  const params = await paramsPromise;
  return crmList(req, params.entity);
}

export async function POST(
  req: NextRequest,
  { params: paramsPromise }: { params: Promise<{ entity: string }> },
) {
  const params = await paramsPromise;
  return crmCreate(req, params.entity);
}
