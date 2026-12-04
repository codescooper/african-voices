import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/crm/auth";
import { prisma } from "@/lib/prisma";
import { toCsv, UTF8_BOM } from "@/lib/csv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/export — exporte tout le jeu de données (enregistrements + métadonnées
// du contributeur + prompt éventuel) au format CSV téléchargeable.
// Admin uniquement : contient les métadonnées personnelles des contributeurs.
export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  try {
    const recordings = await prisma.recording.findMany({
      orderBy: { createdAt: "asc" },
      include: { contributor: true, prompt: true },
    });

    const headers = [
      "recording_id",
      "created_at",
      "language",
      "transcript",
      "audio_url",
      "file_name",
      "mime_type",
      "file_size_bytes",
      "duration_ms",
      "contributor_id",
      "pseudonym",
      "age_range",
      "gender",
      "country",
      "region",
      "native_language",
      "consent",
      "prompt_id",
      "prompt_text",
    ];

    const rows = recordings.map((r) => [
      r.id,
      r.createdAt.toISOString(),
      r.language,
      r.transcript ?? "",
      `/api/audio/${r.id}`,
      r.fileName,
      r.mimeType,
      r.fileSize,
      r.durationMs,
      r.contributorId,
      r.contributor.pseudonym,
      r.contributor.ageRange,
      r.contributor.gender,
      r.contributor.country,
      r.contributor.region ?? "",
      r.contributor.nativeLanguage,
      r.contributor.consent,
      r.promptId ?? "",
      r.prompt?.text ?? "",
    ]);

    const csv = UTF8_BOM + toCsv(headers, rows);

    // Date du jour pour nommer le fichier (YYYY-MM-DD).
    const stamp = new Date().toISOString().slice(0, 10);
    const filename = `african-voices-export-${stamp}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[GET /api/export]", err);
    return NextResponse.json(
      { error: "Impossible de générer l'export CSV." },
      { status: 500 },
    );
  }
}
