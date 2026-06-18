import { prisma } from "@/lib/prisma";
import {
  TranscriptionModerationRow,
  ModerationItem,
} from "@/components/TranscriptionModerationRow";

export const dynamic = "force-dynamic";

export default async function AdminTranscriptionsPage() {
  const [transcriptions, counts] = await Promise.all([
    prisma.transcription.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 200,
      include: { recording: { select: { id: true } } },
    }),
    prisma.transcription.groupBy({ by: ["status"], _count: true }),
  ]);

  const countOf = (s: string) =>
    counts.find((c) => c.status === s)?._count ?? 0;

  const items: ModerationItem[] = transcriptions.map((t) => ({
    id: t.id,
    text: t.text,
    language: t.language,
    status: t.status as ModerationItem["status"],
    recordingId: t.recording.id,
  }));

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-100">
          Modération des transcriptions
        </h1>
        <p className="text-sm text-slate-400">
          {countOf("PENDING")} en attente · {countOf("APPROVED")} approuvées ·{" "}
          {countOf("REJECTED")} rejetées
        </p>
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          ⚠️ Page non protégée dans ce MVP. À sécuriser par une authentification
          admin avant toute mise en production.
        </p>
      </section>

      {items.length === 0 ? (
        <div className="glass p-10 text-center text-sm text-slate-400">
          Aucune transcription soumise pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((item) => (
            <TranscriptionModerationRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
