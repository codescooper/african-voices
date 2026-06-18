"use client";

// Égaliseur : barres dont la hauteur réagit au niveau sonore en direct.
// Au repos (active=false), les barres retombent à une hauteur minimale.
const WEIGHTS = [0.45, 0.75, 1, 0.85, 0.6, 0.9, 0.55]; // profil central plus haut

interface Props {
  level: number; // 0..1
  active: boolean;
}

export function VoiceBars({ level, active }: Props) {
  return (
    <div className="flex h-12 items-end justify-center gap-1.5">
      {WEIGHTS.map((w, i) => {
        const h = active ? 12 + level * w * 100 : 6;
        return (
          <span
            key={i}
            className="w-1.5 rounded-full bg-gradient-to-t from-amber-400 to-rose-400 transition-[height] duration-100 ease-out"
            style={{ height: `${Math.min(48, h)}px`, opacity: active ? 1 : 0.35 }}
          />
        );
      })}
    </div>
  );
}
