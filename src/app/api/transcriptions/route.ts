import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { transcriptionSchema, flattenZodErrors } from "@/lib/validation";

export const runtime = "nodejs";

// GET /api/transcriptions?status=PENDING — liste pour la modération (admin).
export async function GET(req: NextRequest) {
  try {
    const statusParam = req.nextUrl.searchParams.get("status");
    const allowed = ["PENDING", "APPROVED", "REJECTED"] as const;
    const where =
      statusParam && (allowed as readonly string[]).includes(statusParam)
        ? { status: statusParam as (typeof allowed)[number] }
        : {};

    const transcriptions = await prisma.transcription.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        recording: { select: { id: true, language: true, durationMs: true } },
      },
    });
    return NextResponse.json({ transcriptions });
  } catch (err) {
    console.error("[GET /api/transcriptions]", err);
    return NextResponse.json(
      { error: "Impossible de récupérer les transcriptions." },
      { status: 500 },
    );
  }
}

// POST /api/transcriptions — soumission d'une transcription communautaire.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Corps JSON invalide." }, { status: 400 });
    }

    const result = transcriptionSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation échouée.", fields: flattenZodErrors(result.error) },
        { status: 422 },
      );
    }
    const data = result.data;

    // L'enregistrement doit exister et être exploitable.
    const recording = await prisma.recording.findUnique({
      where: { id: data.recordingId },
      select: { id: true, status: true },
    });
    if (!recording) {
      return NextResponse.json(
        { error: "Enregistrement introuvable." },
        { status: 404 },
      );
    }
    if (recording.status !== "USABLE") {
      return NextResponse.json(
        { error: "Cet enregistrement n'est pas ouvert à la transcription." },
        { status: 409 },
      );
    }

    const transcription = await prisma.transcription.create({
      data: {
        recordingId: data.recordingId,
        text: data.text,
        language: data.language,
        transcriberKey: data.transcriberKey,
      },
    });

    return NextResponse.json({ id: transcription.id }, { status: 201 });
  } catch (err) {
    // Violation de la contrainte d'unicité (recordingId, transcriberKey) :
    // cette personne a déjà transcrit cet audio.
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Vous avez déjà transcrit cet enregistrement." },
        { status: 409 },
      );
    }
    console.error("[POST /api/transcriptions]", err);
    return NextResponse.json(
      { error: "Erreur serveur lors de l'enregistrement de la transcription." },
      { status: 500 },
    );
  }
}
