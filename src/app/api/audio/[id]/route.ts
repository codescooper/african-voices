import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readAudioFile } from "@/lib/storage";

export const runtime = "nodejs";

// GET /api/audio/[id] — diffuse le fichier audio associé à un enregistrement.
export async function GET(
  _req: NextRequest,
  { params: paramsPromise }: { params: Promise<{ id: string }> },
) {
  const params = await paramsPromise;
  try {
    const recording = await prisma.recording.findUnique({
      where: { id: params.id },
      select: { fileName: true, mimeType: true },
    });

    if (!recording) {
      return NextResponse.json({ error: "Introuvable." }, { status: 404 });
    }

    const buffer = await readAudioFile(recording.fileName);
    // Buffer est une sous-classe de Uint8Array ; on convertit explicitement
    // pour satisfaire le type BodyInit attendu par NextResponse.
    const body = new Uint8Array(buffer);

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": recording.mimeType,
        "Content-Length": String(body.byteLength),
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (err) {
    console.error("[GET /api/audio/[id]]", err);
    return NextResponse.json(
      { error: "Impossible de lire le fichier audio." },
      { status: 500 },
    );
  }
}
