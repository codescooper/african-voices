import { PrismaClient } from "@prisma/client";

// Seed du CRM Écosystème. Idempotent via `upsert` create-only (update vide) sur
// une clé naturelle unique : relancer le seed n'écrase JAMAIS les modifications
// faites depuis l'UI. On ne seede PAS EcosystemSetting (clé API).

const PEOPLE = [
  {
    fullName: "Jean-Martial Kouamé",
    role: "Linguistique appliquée, langues ivoiriennes",
    institution:
      "Institut de Linguistique Appliquée / Université Félix Houphouët-Boigny",
    country: "Côte d'Ivoire",
    city: "Abidjan",
    priority: "HIGH" as const,
    status: "TO_CONTACT" as const,
    notes:
      "Contact stratégique pour cadrage scientifique, langues ivoiriennes, normalisation, ILA.",
  },
  {
    fullName: "Yaya Konaté",
    role: "Chercheur en sciences du langage",
    expertise: "Dioula véhiculaire, langues mandé nord, sociolinguistique",
    country: "Côte d'Ivoire",
    priority: "HIGH" as const,
    status: "TO_CONTACT" as const,
    notes: "Priorité absolue pour le dioula de Côte d'Ivoire.",
  },
  {
    fullName: "Béatrice Akissi Boutin",
    role: "Chercheuse en sociolinguistique",
    expertise: "Plurilinguisme ivoirien, français ivoirien, langues locales",
    country: "Côte d'Ivoire",
    priority: "MEDIUM" as const,
    status: "TO_CONTACT" as const,
    notes:
      "Utile pour comprendre les usages urbains, les contacts de langues et les pratiques réelles.",
  },
  {
    fullName: "Pierre Adou Kouadio",
    role: "Enseignant-chercheur",
    institution: "Institut de Linguistique Appliquée",
    country: "Côte d'Ivoire",
    priority: "MEDIUM" as const,
    status: "TO_CONTACT" as const,
    notes: "Ressource potentielle pour méthodologie linguistique et réseau ILA.",
  },
  {
    fullName: "N'Goran Jacques Kouacou",
    role: "Chercheur en sciences du langage",
    expertise: "Nouchi, langues urbaines, sociolinguistique",
    country: "Côte d'Ivoire",
    priority: "MEDIUM" as const,
    status: "TO_CONTACT" as const,
    notes: "Intéressant pour les variations urbaines et l'adoption grand public.",
  },
];

const ORGANIZATIONS = [
  {
    name: "Institut de Linguistique Appliquée",
    type: "RESEARCH_CENTER" as const,
    country: "Côte d'Ivoire",
    city: "Abidjan",
    priority: "HIGH" as const,
    status: "TO_CONTACT" as const,
    relevance:
      "Institution clé pour les langues ivoiriennes, corpus, dictionnaires, normalisation, chercheurs.",
  },
  {
    name: "Université Félix Houphouët-Boigny",
    type: "UNIVERSITY" as const,
    country: "Côte d'Ivoire",
    city: "Abidjan",
    priority: "HIGH" as const,
    status: "TO_CONTACT" as const,
    relevance:
      "Université de rattachement de nombreux chercheurs en linguistique.",
  },
  {
    name: "Masakhane",
    type: "COMMUNITY" as const,
    country: "Pan-Africain",
    email: "masakhanetranslation@gmail.com",
    website: "https://www.masakhane.io",
    priority: "HIGH" as const,
    status: "TO_CONTACT" as const,
    relevance:
      "Communauté NLP africaine spécialisée dans les langues africaines à faibles ressources.",
  },
  {
    name: "Lacuna Fund",
    type: "NGO" as const,
    country: "International",
    website: "https://lacunafund.org",
    priority: "MEDIUM" as const,
    status: "TO_CONTACT" as const,
    relevance:
      "Financement et datasets pour langues africaines, IA et données ouvertes.",
  },
  {
    name: "AI4D Africa",
    type: "NGO" as const,
    country: "Pan-Africain",
    priority: "MEDIUM" as const,
    status: "TO_CONTACT" as const,
    relevance:
      "Programme IA pour le développement, langues africaines, ressources ouvertes.",
  },
  {
    name: "Radios communautaires du nord ivoirien",
    type: "MEDIA" as const,
    country: "Côte d'Ivoire",
    priority: "HIGH" as const,
    status: "TO_CONTACT" as const,
    relevance: "Source potentielle d'audios naturels en dioula ivoirien.",
  },
];

const RESOURCES = [
  {
    title: "Guide de transcription orthographique du dioula",
    type: "ORTHOGRAPHY_GUIDE" as const,
    language: "Dioula",
    country: "Burkina Faso",
    year: 2003,
    source: "Commission Nationale des Langues Burkinabè",
    relevance:
      "Référence comparative utile, mais ne doit pas être imposée comme norme du dioula ivoirien.",
    status: "TO_REVIEW" as const,
    notes: "À utiliser comme base comparative Burkina.",
  },
  {
    title: "Le noyau du code orthographique du dioula au Burkina Faso",
    type: "RESEARCH_PAPER" as const,
    language: "Dioula",
    country: "Burkina Faso",
    author: "Mohamadou Diallo",
    relevance:
      "Analyse scientifique utile sur la normalisation, les variantes et les choix orthographiques.",
    status: "TO_REVIEW" as const,
    notes: "À utiliser pour concevoir la couche de normalisation et variantes.",
  },
  {
    title:
      "Le dioula véhiculaire : situation sociolinguistique en Côte d'Ivoire",
    type: "RESEARCH_PAPER" as const,
    language: "Dioula",
    country: "Côte d'Ivoire",
    author: "Yaya Konaté",
    relevance: "Ressource prioritaire pour le dioula de Côte d'Ivoire.",
    status: "TO_REVIEW" as const,
    notes: "À rechercher et intégrer si disponible légalement.",
  },
];

const DATASETS = [
  {
    name: "Masakhane datasets",
    language: "African languages",
    type: "PARALLEL_CORPUS" as const,
    source: "Masakhane",
    url: "https://github.com/masakhane-io",
    usability: "HIGH" as const,
    notes:
      "Vérifier s'il existe des ressources jula, bambara, mandingue, dioula ou mandé.",
  },
  {
    name: "Kafibélé corpus",
    language: "Sénoufo / langues ivoiriennes potentielles",
    type: "TEXT" as const,
    source: "À vérifier",
    usability: "MEDIUM" as const,
    notes: "Ressource potentielle pour approche corpus en Côte d'Ivoire.",
  },
  {
    name: "Bambara / Mandingue corpora",
    language: "Bambara, Mandingue, Jula",
    type: "TEXT" as const,
    usability: "MEDIUM" as const,
    notes: "Utile comme langues proches pour comparaison et transfert.",
  },
];

const RESEARCH_QUERIES = [
  "dioula Côte d'Ivoire linguistique chercheur",
  "jula Côte d'Ivoire sociolinguistique PDF",
  "dioula véhiculaire Côte d'Ivoire Yaya Konaté",
  "Institut de Linguistique Appliquée Abidjan dioula",
  "langues mandé nord Côte d'Ivoire corpus",
  "dioula Côte d'Ivoire dictionnaire",
  "jula Côte d'Ivoire orthographe",
  "Masakhane jula dioula dataset",
  "Mandingue Bambara Jula corpus NLP",
  "African low resource languages speech corpus",
  "radios communautaires nord Côte d'Ivoire dioula",
  "alphabétisation dioula Côte d'Ivoire",
  "Université Félix Houphouët-Boigny linguistique dioula",
  "Cahiers Ivoiriens de Recherche Linguistique dioula",
  "thèse dioula Côte d'Ivoire PDF",
];

export async function seedCrm(prisma: PrismaClient): Promise<void> {
  // fullName/name/title ne sont plus @unique (homonymes légitimes autorisés) :
  // idempotence via findFirst-puis-create, comme le seed des Prompt.
  for (const p of PEOPLE) {
    const existing = await prisma.personResource.findFirst({
      where: { fullName: p.fullName },
    });
    if (!existing) await prisma.personResource.create({ data: p });
  }
  for (const o of ORGANIZATIONS) {
    const existing = await prisma.organization.findFirst({
      where: { name: o.name },
    });
    if (!existing) await prisma.organization.create({ data: o });
  }
  for (const r of RESOURCES) {
    const existing = await prisma.linguisticResource.findFirst({
      where: { title: r.title },
    });
    if (!existing) await prisma.linguisticResource.create({ data: r });
  }
  for (const d of DATASETS) {
    const existing = await prisma.dataset.findFirst({ where: { name: d.name } });
    if (!existing) await prisma.dataset.create({ data: d });
  }
  // query reste @unique → upsert create-only conservé.
  for (const q of RESEARCH_QUERIES) {
    await prisma.researchQuery.upsert({
      where: { query: q },
      update: {},
      create: { query: q, category: "dioula / écosystème", frequency: "DAILY" },
    });
  }

  console.log(
    `Seed CRM : ${PEOPLE.length} personnes, ${ORGANIZATIONS.length} organisations, ${RESOURCES.length} ressources, ${DATASETS.length} datasets, ${RESEARCH_QUERIES.length} requêtes (upsert create-only).`,
  );
}
