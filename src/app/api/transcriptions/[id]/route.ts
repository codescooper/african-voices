import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/crm/auth";
import { transcriptionReviewSchema } from "@/lib/validation";

export const runtime = "nodejs";

// PATCH /api/transcriptions/[id] — modération : approuver ou rejeter.
// Réservée aux modérateurs : exige une session admin valide (cookie signé).
export async function PATCH(
  req: NextRequest,
  { params: paramsPromise }: { params: Promise<{ id: string }> },
) {
  const params = await paramsPromise;
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => null);
    const result = transcriptionReviewSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Statut de modération invalide." },
        { status: 422 },
      );
    }

    const updated = await prisma.transcription.update({
      where: { id: params.id },
      data: { status: result.data.status, reviewedAt: new Date() },
      select: { id: true, status: true },
    });

    return NextResponse.json({ transcription: updated });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Transcription introuvable." },
        { status: 404 },
      );
    }
    console.error("[PATCH /api/transcriptions/[id]]", err);
    return NextResponse.json(
      { error: "Erreur serveur lors de la modération." },
      { status: 500 },
    );
  }
}
