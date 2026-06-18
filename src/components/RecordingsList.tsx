import { prisma } from "@/lib/prisma";
import { AGE_RANGES, COUNTRIES, GENDERS } from "@/lib/constants";

function label(
  list: ReadonlyArray<{ value: string; label: string }>,
  value: string,
): string {
  return list.find((x) => x.value === value)?.label ?? value;
}

function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}m ${(s % 60).toString().padStart(2, "0")}s`;
}

function formatSize(bytes: number): string {
  return `${(bytes / 1024).toFixed(0)} Ko`;
}

// Server Component : lit directement la base via Prisma. Rendu en cartes (mobile-first).
export async function RecordingsList() {
  const recordings = await prisma.recording.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { contributor: true },
  });

  if (recordings.length === 0) {
    return (
      <div className="glass p-10 text-center text-sm text-slate-400">
        Aucun enregistrement pour le moment. Soyez la première voix 🎙️
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {recordings.map((r) => (
        <div key={r.id} className="glass space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-400/80 to-rose-500/80 text-xs font-bold text-white">
                {r.contributor.pseudonym.slice(0, 2).toUpperCase()}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-medium text-slate-100">
                  {r.contributor.pseudonym}
                </p>
                <p className="text-xs text-slate-400">
                  {label(COUNTRIES, r.contributor.country)} ·{" "}
                  {label(GENDERS, r.contributor.gender)} ·{" "}
                  {label(AGE_RANGES, r.contributor.ageRange)}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-medium text-brand-light">
              {r.language}
            </span>
          </div>

          <audio
            controls
            preload="none"
            src={`/api/audio/${r.id}`}
            className="w-full"
          />

          <div className="flex justify-between text-xs text-slate-500">
            <span>{formatDuration(r.durationMs)}</span>
            <span>{formatSize(r.fileSize)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
