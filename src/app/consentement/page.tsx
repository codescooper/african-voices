import type { Metadata } from "next";
import { CONSENT_VERSION, DATASET_LICENSE, MIN_AGE } from "@/lib/consent";

export const metadata: Metadata = {
  title: "Consentement et licence · AfricanVoices",
};

// Lu à l'exécution : l'adresse de contact se règle sur le serveur (CONTACT_EMAIL).
export const dynamic = "force-dynamic";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold text-white">{title}</h2>
      <div className="space-y-2 text-sm leading-relaxed text-slate-300">{children}</div>
    </section>
  );
}

export default function ConsentPage() {
  const contact = process.env.CONTACT_EMAIL?.trim();

  return (
    <article className="glass space-y-6 p-6 sm:p-8">
      <header className="space-y-1">
        <h1 className="text-xl font-bold text-white">Note de consentement</h1>
        <p className="text-xs text-slate-400">
          Version du {CONSENT_VERSION.split("-").reverse().join("/")}
        </p>
      </header>

      <p className="text-sm leading-relaxed text-slate-300">
        AfricanVoices réunit des enregistrements de voix dans les langues
        africaines pour construire des jeux de données ouverts : apprendre,
        documenter et préserver ces langues, et aider à créer des outils (sous-titres,
        reconnaissance et synthèse vocale, traduction) qui les comprennent. Lisez
        cette note avant de participer.
      </p>

      <Section title="1. Qui peut participer">
        <p>
          Il faut avoir <strong>{MIN_AGE} ans ou plus</strong>. Nous ne recueillons
          pas la voix des enfants pour l&apos;instant.
        </p>
        <p>
          La participation est <strong>libre et gratuite</strong>. Vous pouvez
          arrêter à tout moment, sans avoir à vous justifier.
        </p>
      </Section>

      <Section title="2. Ce que nous recueillons">
        <ul className="list-disc space-y-1 pl-5">
          <li>votre enregistrement audio ;</li>
          <li>
            un <strong>pseudonyme</strong> que vous choisissez (n&apos;indiquez pas
            votre vrai nom) ;
          </li>
          <li>
            votre tranche d&apos;âge, votre genre, votre pays, éventuellement votre
            région, votre langue maternelle et la langue parlée ;
          </li>
          <li>la transcription du texte, si vous la donnez.</li>
        </ul>
        <p>
          Nous ne demandons ni nom, ni téléphone, ni adresse. Évitez de dire dans
          l&apos;enregistrement des informations qui permettent de vous
          reconnaître (nom, adresse, numéro…).
        </p>
        <p>
          Une voix reste une donnée personnelle : des proches peuvent la
          reconnaître. Ne participez que si cela vous convient.
        </p>
      </Section>

      <Section title="3. Ce que nous en faisons">
        <p>
          Les enregistrements sont écoutés et vérifiés par l&apos;équipe, puis
          transcrits par la communauté. Ceux qui sont validés sont publiés dans
          un <strong>jeu de données ouvert</strong>, avec les informations
          ci-dessus mais <strong>sans votre pseudonyme</strong>.
        </p>
        <p>
          Ce jeu de données est publié sous licence{" "}
          <a
            href={DATASET_LICENSE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-300 underline underline-offset-2"
          >
            {DATASET_LICENSE.name}
          </a>
          . Toute personne pourra donc l&apos;utiliser, y compris pour la
          recherche, l&apos;enseignement ou des usages commerciaux, à condition
          de citer « {DATASET_LICENSE.attribution} ».
        </p>
        <p>
          Il est interdit d&apos;utiliser ces voix pour se faire passer pour
          quelqu&apos;un ou pour tenter d&apos;identifier les personnes qui ont
          participé.
        </p>
      </Section>

      <Section title="4. Où sont gardées les données">
        <p>
          Sur un serveur géré par l&apos;équipe AfricanVoices, avec des
          sauvegardes. Seule l&apos;équipe peut voir la liste complète des
          enregistrements et des informations avant publication.
        </p>
      </Section>

      <Section title="5. Retirer votre participation">
        <p>
          Après l&apos;envoi, une <strong>référence</strong> s&apos;affiche.
          Gardez-la. Avec cette référence, vous pouvez demander à tout moment
          que votre enregistrement soit supprimé.
        </p>
        <p>
          Nous le retirons du serveur et des prochaines versions du jeu de
          données. Les copies déjà téléchargées par d&apos;autres avant votre
          demande ne peuvent pas être effacées.
        </p>
        <p>
          Pour faire la demande :{" "}
          {contact ? (
            <a href={`mailto:${contact}`} className="text-amber-300 underline underline-offset-2">
              {contact}
            </a>
          ) : (
            <>contactez la personne ou l&apos;association qui vous a invité(e) à participer.</>
          )}
        </p>
      </Section>

      <Section title="6. Votre accord">
        <p>
          En cochant la case du formulaire, vous confirmez avoir {MIN_AGE} ans ou
          plus, avoir lu cette note et accepter la publication de votre voix dans
          les conditions ci-dessus. Nous gardons la date et la version de la note
          que vous avez acceptée.
        </p>
      </Section>
    </article>
  );
}
