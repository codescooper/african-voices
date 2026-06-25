import { TemplateCard } from "@/components/crm/TemplateCard";

export const dynamic = "force-dynamic";

const RESEARCHER_BODY = `Bonjour Professeur/Docteur,

Je me permets de vous contacter dans le cadre d'un projet appelé AfricanVoices, une plateforme destinée à collecter des enregistrements audio, des transcriptions, des traductions et des ressources linguistiques pour les langues africaines.

Notre premier axe de travail concerne le dioula / jula de Côte d'Ivoire.

L'objectif est de constituer un corpus linguistique fiable, validé par des locuteurs et des experts, afin de soutenir à terme des outils comme la reconnaissance vocale, la traduction automatique, les dictionnaires numériques et les assistants vocaux pour les langues africaines.

Je souhaiterais échanger avec vous afin de recueillir vos conseils sur :
- les ressources existantes ;
- les précautions méthodologiques ;
- les variantes du dioula ivoirien ;
- les contacts scientifiques ou institutionnels pertinents ;
- les possibilités de collaboration.

Seriez-vous disponible pour un court échange ?

Cordialement,
Manuel Agnero
AfricanVoices
Abidjan, Côte d'Ivoire`;

const MASAKHANE_BODY = `Hello Masakhane team,

My name is Manuel Agnero and I am based in Côte d'Ivoire.

I am currently building AfricanVoices, a platform designed to collect speech recordings, transcriptions, translations and linguistic resources for African languages.

Our first focus is Dioula / Jula as spoken in Côte d'Ivoire.

The goal is to create a high-quality linguistic corpus that could later support speech recognition, machine translation, dictionaries and African language technologies.

I would love to learn:
- whether there are existing Dioula/Jula datasets from Côte d'Ivoire;
- recommended standards for corpus collection;
- metadata and annotation practices;
- whether there are Masakhane contributors working on Jula, Dioula, Bambara, Manding or related Mandé languages;
- opportunities for collaboration.

I would also be happy to present the platform prototype.

Best regards,
Manuel Agnero
AfricanVoices
Abidjan, Côte d'Ivoire`;

export default function TemplatesPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-100">
          Messages de contact
        </h1>
        <p className="text-sm text-slate-400">
          Modèles prêts à l&apos;emploi. Personnalisez le nom du destinataire
          avant l&apos;envoi.
        </p>
      </div>

      <TemplateCard
        title="Template chercheur (FR)"
        subject="Projet de corpus linguistique et IA pour le dioula de Côte d'Ivoire"
        body={RESEARCHER_BODY}
      />

      <TemplateCard
        title="Template Masakhane (EN)"
        subject="Dioula de Côte d'Ivoire – corpus linguistique et plateforme de collecte"
        body={MASAKHANE_BODY}
      />
    </div>
  );
}
