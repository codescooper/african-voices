import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AfricanVoices — Collecte de données vocales",
  description:
    "Plateforme de collecte d'enregistrements audio et de métadonnées pour les langues africaines.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0a0f1f]/70 backdrop-blur-xl">
          <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-xs font-bold text-white shadow-lg">
                AV
              </span>
              <span className="text-base font-semibold text-slate-100">
                African<span className="text-brand">Voices</span>
              </span>
            </Link>
            <div className="flex gap-0.5 text-sm sm:gap-1">
              <Link
                href="/"
                className="rounded-lg px-2.5 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white sm:px-3"
              >
                Contribuer
              </Link>
              <Link
                href="/transcribe"
                className="rounded-lg px-2.5 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white sm:px-3"
              >
                Transcrire
              </Link>
              <Link
                href="/recordings"
                className="rounded-lg px-2.5 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white sm:px-3"
              >
                Enregistrements
              </Link>
              <Link
                href="/admin/transcriptions"
                className="rounded-lg px-2.5 py-1.5 text-slate-500 transition hover:bg-white/5 hover:text-white sm:px-3"
              >
                Admin
              </Link>
              <Link
                href="/ecosystem-crm"
                className="rounded-lg px-2.5 py-1.5 text-slate-500 transition hover:bg-white/5 hover:text-white sm:px-3"
              >
                CRM
              </Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-10">{children}</main>
        <footer className="mx-auto max-w-3xl px-4 py-10 text-center text-xs text-slate-500">
          AfricanVoices · MVP de collecte de données vocales
        </footer>
      </body>
    </html>
  );
}
