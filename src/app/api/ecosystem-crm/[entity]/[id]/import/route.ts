import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/crm/auth";
import { getEntityDef } from "@/lib/crm/entities.server";
import { flattenZodErrors } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// importAs → clé d'entité cible.
const TARGET: Record<string, string> = {
  PERSON: "people",
  ORGANIZATION: "organizations",
  RESOURCE: "resources",
  DATASET: "datasets",
};

// Erreur sentinelle : la découverte a déjà été importée (réservation perdue).
class AlreadyImportedError extends Error {}

// POST /api/ecosystem-crm/findings/<id>/import
// Crée une entité (personne/organisation/ressource/dataset) à partir d'un
// formulaire prérempli et marque la découverte comme IMPORTED. La réservation du
// statut est ATOMIQUE (updateMany conditionnel dans la transaction) pour éviter
// le double-import concurrent (TOCTOU).
export async function POST(
  req: NextRequest,
  { params: paramsPromise }: { params: Promise<{ entity: string; id: string }> },
) {
  const params = await paramsPromise;
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  if (params.entity !== "findings") {
    return NextResponse.json(
      { error: "Import disponible uniquement pour les découvertes." },
      { status: 400 },
    );
  }

  const body = await req.json().catch(() => null);
  const importAs = typeof body?.importAs === "string" ? body.importAs : "";
  const targetKey = TARGET[importAs];
  if (!targetKey) {
    return NextResponse.json({ error: "Type d'import invalide." }, { status: 400 });
  }
  const def = getEntityDef(targetKey);
  if (!def) return NextResponse.json({ error: "Cible inconnue." }, { status: 400 });

  const parsed = def.schema.safeParse(body?.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation échouée.", fields: flattenZodErrors(parsed.error) },
      { status: 422 },
    );
  }

  // 404 explicite si la découverte n'existe pas (la course est gérée dans la tx).
  const finding = await prisma.researchFinding.findUnique({
    where: { id: params.id },
  });
  if (!finding) {
    return NextResponse.json({ error: "Découverte introuvable." }, { status: 404 });
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      // Réservation atomique : seul le premier import (status != IMPORTED) gagne.
      const reserved = await tx.researchFinding.updateMany({
        where: { id: params.id, status: { not: "IMPORTED" } },
        data: { status: "IMPORTED" },
      });
      if (reserved.count !== 1) throw new AlreadyImportedError();

      const delegate = (
        tx as unknown as Record<
          string,
          { create: (a: unknown) => Promise<{ id: string }> }
        >
      )[def.prismaModel];
      if (!delegate || typeof delegate.create !== "function") {
        throw new Error(`Modèle Prisma introuvable : ${def.prismaModel}`);
      }

      const item = await delegate.create({ data: parsed.data });
      // Trace l'entité créée (si l'entité échoue, toute la tx — dont la
      // réservation du statut — est annulée, la découverte reste importable).
      await tx.researchFinding.update({
        where: { id: params.id },
        data: { importedType: importAs, importedId: item.id },
      });
      return item;
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AlreadyImportedError) {
      return NextResponse.json(
        { error: "Cette découverte a déjà été importée." },
        { status: 409 },
      );
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const target = (err.meta?.target as string[] | undefined)?.join(", ");
      return NextResponse.json(
        {
          error: target
            ? `Une entrée avec ce(tte) ${target} existe déjà.`
            : "Doublon : cette entité existe déjà.",
        },
        { status: 409 },
      );
    }
    console.error("[POST findings import]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
