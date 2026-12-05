import { CONSENT_VERSION } from "@/lib/consent";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/crm/auth";
import { contributionMetadataSchema, flattenZodErrors } from "@/lib/validation";
import { ACCEPTED_AUDIO_MIME } from "@/lib/constants";
import { getMaxAudioBytes, saveAudioFile, deleteAudioFile } from "@/lib/storage";
import { rateLimit } from "@/lib/rate-limit";
import { audioMatchesMime } from "@/lib/audio-signature";

export const runtime = "nodejs"; // accès au système de fichiers requis

// GET /api/contributions — liste des enregistrements collectés (admin
// uniquement : expose les métadonnées des contributeurs).
export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  try {
    const recordings = await prisma.recording.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        contributor: {
          select: {
            pseudonym: true,
            country: true,
            ageRange: true,
            gender: true,
            nativeLanguage: true,
          },
        },
      },
    });
    return NextResponse.json({ recordings });
  } catch (err) {
    console.error("[GET /api/contributions]", err);
    return NextResponse.json(
      { error: "Impossible de récupérer les enregistrements." },
      { status: 500 },
    );
  }
}

// POST /api/contributions — crée un contributeur + son enregistrement audio.
// Corps attendu : multipart/form-data { metadata: JSON string, audio: File }.
export async function POST(req: NextRequest) {
  let savedFileName: string | null = null;
  // Anti-spam : 30 envois / 10 min / IP par défaut (CONTRIBUTION_RATE_LIMIT).
  const retryAfter = rateLimit(req, "contrib", {
    envVar: "CONTRIBUTION_RATE_LIMIT",
    defaultMax: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: "Trop d'envois depuis ce réseau. Réessayez dans quelques minutes." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }
  try {
    const form = await req.formData();
    const rawMetadata = form.get("metadata");
    const audio = form.get("audio");

    // 1) Validation de la présence des champs
    if (typeof rawMetadata !== "string") {
      return NextResponse.json(
        { error: "Métadonnées manquantes." },
        { status: 400 },
      );
    }
    if (!(audio instanceof File)) {
      return NextResponse.json(
        { error: "Fichier audio manquant." },
        { status: 400 },
      );
    }

    // 2) Validation des métadonnées (Zod, côté serveur)
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawMetadata);
    } catch {
      return NextResponse.json(
        { error: "Métadonnées JSON invalides." },
        { status: 400 },
      );
    }

    const result = contributionMetadataSchema.safeParse(parsedJson);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation échouée.", fields: flattenZodErrors(result.error) },
        { status: 422 },
      );
    }
    const meta = result.data;

    // 3) Validation du fichier audio (type + taille)
    // Les navigateurs ajoutent souvent un suffixe codec (ex : "audio/webm;codecs=opus").
    // On ne valide et ne stocke que le type de base.
    const rawType = audio.type || "application/octet-stream";
    const mimeType = rawType.split(";")[0].trim().toLowerCase();
    if (!ACCEPTED_AUDIO_MIME.includes(mimeType as (typeof ACCEPTED_AUDIO_MIME)[number])) {
      return NextResponse.json(
        { error: `Type audio non supporté : ${rawType}.` },
        { status: 415 },
      );
    }

    const maxBytes = getMaxAudioBytes();
    if (audio.size === 0) {
      return NextResponse.json(
        { error: "Le fichier audio est vide." },
        { status: 400 },
      );
    }
    if (audio.size > maxBytes) {
      return NextResponse.json(
        { error: `Fichier trop volumineux (max ${Math.round(maxBytes / 1024 / 1024)} Mo).` },
        { status: 413 },
      );
    }

    // 4) Écriture du fichier sur disque
    const buffer = Buffer.from(await audio.arrayBuffer());
    if (!audioMatchesMime(buffer, mimeType)) {
      return NextResponse.json(
        { error: "Le contenu du fichier ne correspond pas à un audio valide." },
        { status: 415 },
      );
    }
    savedFileName = await saveAudioFile(buffer, mimeType);

    // 5) Persistance en base (contributeur + enregistrement) dans une transaction
    const recording = await prisma.$transaction(async (tx) => {
      const contributor = await tx.contributor.create({
        data: {
          pseudonym: meta.pseudonym,
          ageRange: meta.ageRange as any,
          gender: meta.gender as any,
          country: meta.country,
          region: meta.region || null,
          nativeLanguage: meta.nativeLanguage,
          consent: meta.consent,
          consentVersion: CONSENT_VERSION,
          consentedAt: new Date(),
        },
      });

      return tx.recording.create({
        data: {
          language: meta.language,
          transcript: meta.transcript || null,
          fileName: savedFileName!,
          mimeType,
          fileSize: audio.size,
          durationMs: meta.durationMs,
          contributorId: contributor.id,
          promptId: meta.promptId || null,
        },
      });
    }, {
      // Neon (serverless) peut suspendre son compute après inactivité ; le
      // réveil à froid prend quelques secondes. On élargit donc les délais :
      // maxWait = temps d'attente pour démarrer la transaction, timeout = durée max.
      maxWait: 15000,
      timeout: 20000,
    });

    return NextResponse.json({ id: recording.id }, { status: 201 });
  } catch (err) {
    // Rollback best-effort du fichier si la base a échoué après l'écriture disque.
    if (savedFileName) {
      await deleteAudioFile(savedFileName).catch(() => undefined);
    }
    console.error("[POST /api/contributions]", err);
    return NextResponse.json(
      { error: "Erreur serveur lors de l'enregistrement." },
      { status: 500 },
    );
  }
}
