import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { toCsv, UTF8_BOM } from "@/lib/csv";
import { flattenZodErrors } from "@/lib/validation";
import { requireAdmin } from "./auth";
import { getEntityDef, type EntityDef } from "./entities.server";

const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 20;
const EXPORT_CAP = 5000;

const unauthorized = () =>
  NextResponse.json({ error: "Non autorisé." }, { status: 401 });
const unknownEntity = () =>
  NextResponse.json({ error: "Entité inconnue." }, { status: 404 });
const serverError = () =>
  NextResponse.json({ error: "Erreur serveur." }, { status: 500 });

function handlePrismaError(err: unknown, ctx: string): NextResponse {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = (err.meta?.target as string[] | undefined)?.join(", ");
      return NextResponse.json(
        {
          error: target
            ? `Une entrée avec ce(tte) ${target} existe déjà.`
            : "Valeur en doublon (contrainte d'unicité).",
        },
        { status: 409 },
      );
    }
    if (err.code === "P2025") {
      return NextResponse.json({ error: "Introuvable." }, { status: 404 });
    }
  }
  console.error(`[crud ${ctx}]`, err);
  return serverError();
}

function buildWhere(
  def: EntityDef,
  sp: URLSearchParams,
): Record<string, unknown> {
  const where: Record<string, unknown> = {};
  const q = sp.get("q")?.trim();
  if (q && def.searchFields.length > 0) {
    where.OR = def.searchFields.map((f) => ({
      [f]: { contains: q, mode: "insensitive" },
    }));
  }
  for (const field of def.filterFields) {
    const v = sp.get(field);
    if (v === null || v === "") continue;
    // Ne coercer en booléen QUE les colonnes réellement booléennes (ex.
    // isActive) — sinon ?country=true enverrait un booléen à une colonne String.
    where[field] = def.booleanFilterFields?.includes(field)
      ? v === "true"
      : v;
  }
  return where;
}

// Tri toujours départagé par `id` (cuid) pour une pagination déterministe :
// sans tiebreaker, deux lignes ex æquo peuvent se réordonner entre deux pages.
function buildOrderBy(
  def: EntityDef,
  sp: URLSearchParams,
): Record<string, "asc" | "desc">[] {
  const sort = sp.get("sort");
  const order: "asc" | "desc" = sp.get("order") === "asc" ? "asc" : "desc";
  const primary: Record<string, "asc" | "desc"> =
    sort && def.sortFields.includes(sort)
      ? { [sort]: order }
      : { [def.defaultSort.field]: def.defaultSort.order };
  return [primary, { id: "asc" }];
}

// GET /api/ecosystem-crm/<entity> — liste paginée + recherche + filtres + tri.
export async function crmList(req: NextRequest, key: string) {
  if (!(await requireAdmin(req))) return unauthorized();
  const def = getEntityDef(key);
  if (!def) return unknownEntity();

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Number.parseInt(sp.get("pageSize") || String(DEFAULT_PAGE_SIZE), 10) || DEFAULT_PAGE_SIZE),
  );
  const where = buildWhere(def, sp);
  const orderBy = buildOrderBy(def, sp);

  try {
    const [items, total] = await Promise.all([
      def.delegate.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      def.delegate.count({ where }),
    ]);
    return NextResponse.json({ items, total, page, pageSize });
  } catch (err) {
    return handlePrismaError(err, `list:${key}`);
  }
}

// POST /api/ecosystem-crm/<entity> — création.
export async function crmCreate(req: NextRequest, key: string) {
  if (!(await requireAdmin(req))) return unauthorized();
  const def = getEntityDef(key);
  if (!def) return unknownEntity();

  const body = await req.json().catch(() => null);
  const parsed = def.schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation échouée.", fields: flattenZodErrors(parsed.error) },
      { status: 422 },
    );
  }
  try {
    const item = await def.delegate.create({ data: parsed.data });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return handlePrismaError(err, `create:${key}`);
  }
}

// GET /api/ecosystem-crm/<entity>/<id> — détail.
export async function crmGet(req: NextRequest, key: string, id: string) {
  if (!(await requireAdmin(req))) return unauthorized();
  const def = getEntityDef(key);
  if (!def) return unknownEntity();
  try {
    const item = await def.delegate.findUnique({ where: { id } });
    if (!item) return NextResponse.json({ error: "Introuvable." }, { status: 404 });
    return NextResponse.json({ item });
  } catch (err) {
    return handlePrismaError(err, `get:${key}`);
  }
}

// PATCH /api/ecosystem-crm/<entity>/<id> — modification (objet complet).
export async function crmUpdate(req: NextRequest, key: string, id: string) {
  if (!(await requireAdmin(req))) return unauthorized();
  const def = getEntityDef(key);
  if (!def) return unknownEntity();

  const body = await req.json().catch(() => null);
  const parsed = def.schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation échouée.", fields: flattenZodErrors(parsed.error) },
      { status: 422 },
    );
  }
  try {
    const item = await def.delegate.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ item });
  } catch (err) {
    return handlePrismaError(err, `update:${key}`);
  }
}

// DELETE /api/ecosystem-crm/<entity>/<id> — suppression (+ nettoyage best-effort).
export async function crmDelete(req: NextRequest, key: string, id: string) {
  if (!(await requireAdmin(req))) return unauthorized();
  const def = getEntityDef(key);
  if (!def) return unknownEntity();
  try {
    await def.delegate.delete({ where: { id } });
    if (def.onDeleteCleanup) {
      try {
        await def.onDeleteCleanup(id);
      } catch (e) {
        console.error(`[crud cleanup:${key}]`, e);
      }
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaError(err, `delete:${key}`);
  }
}

// GET /api/ecosystem-crm/<entity>/export — CSV (ignore la pagination, applique
// les filtres/recherche courants, plafonné).
export async function crmExport(req: NextRequest, key: string) {
  if (!(await requireAdmin(req))) return unauthorized();
  const def = getEntityDef(key);
  if (!def) return unknownEntity();

  const sp = req.nextUrl.searchParams;
  const where = buildWhere(def, sp);
  const orderBy = buildOrderBy(def, sp);

  try {
    const items = await def.delegate.findMany({ where, orderBy, take: EXPORT_CAP });
    const rows = items.map((it) => def.csvRow(it));
    const csv = UTF8_BOM + toCsv(def.csvHeaders, rows);
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="crm-${key}-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handlePrismaError(err, `export:${key}`);
  }
}
