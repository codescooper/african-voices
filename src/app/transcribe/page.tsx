import { prisma } from "@/lib/prisma";
import { TranscribeCard } from "@/components/TranscribeCard";

export const dynamic = "force-dynamic";

export default async function TranscribePage() {
  // Enregistrements exploitables, les moins transcrits d'abord pour répartir
  // l'effort de la communauté.
  const recordings = await prisma.recording.findMany({
    where: { status: "USABLE" },
    take: 30,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      language: true,
      durationMs: true,
      _count: { select: { transcriptions: true } },
    },
  });

  // Tri secondaire : priorité aux audios ayant le moins de transcriptions.
  const sorted = [...recordings].sort(
    (a, b) => a._count.transcriptions - b._count.transcriptions,
  );

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-100">
          Transcription communautaire
        </h1>
        <p className="max-w-xl text-sm text-slate-400">
          Écoutez un enregistrement et écrivez ce que vous entendez, dans la
          langue d&apos;origine. Chaque transcription est ensuite vérifiée par un
          modérateur.
        </p>
      </section>

      {sorted.length === 0 ? (
        <div className="glass p-10 text-center text-sm text-slate-400">
          Aucun enregistrement exploitable à transcrire pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {sorted.map((r) => (
            <TranscribeCard
              key={r.id}
              recording={{
                id: r.id,
                language: r.language,
                durationMs: r.durationMs,
                count: r._count.transcriptions,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
