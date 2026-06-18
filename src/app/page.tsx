import { ContributionForm } from "@/components/ContributionForm";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2 text-center">
        <h1 className="bg-gradient-to-br from-amber-200 via-rose-200 to-violet-200 bg-clip-text text-3xl font-bold text-transparent">
          Donnez de la voix
        </h1>
        <p className="mx-auto max-w-md text-sm text-slate-400">
          Enregistrez un extrait dans votre langue. Chaque contribution enrichit
          un jeu de données ouvert pour les langues africaines.
        </p>
      </section>

      <ContributionForm />
    </div>
  );
}
