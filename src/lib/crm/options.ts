// Référentiels d'énumérations du CRM Écosystème.
// Données pures (aucun import Prisma) → utilisables côté client ET serveur.
// Les *_VALUES sont des tuples `as const` consommés par Zod (z.enum) ; les
// libellés et badges pilotent l'affichage. Garder synchronisé avec les enums
// Prisma de prisma/schema.prisma.

export interface Badge {
  label: string;
  classes: string;
}

export interface Option {
  value: string;
  label: string;
}

// Construit la liste d'options {value,label} à partir d'un tuple de valeurs et
// d'un dictionnaire de libellés.
export function toOptions<T extends string>(
  values: readonly T[],
  labels: Record<T, string>,
): Option[] {
  return values.map((v) => ({ value: v, label: labels[v] }));
}

// ── Priorité (PersonResource, Organization, CrmTask) ────────────────────────
export const PRIORITY_VALUES = ["HIGH", "MEDIUM", "LOW"] as const;
export type PriorityValue = (typeof PRIORITY_VALUES)[number];
export const PRIORITY_LABELS: Record<PriorityValue, string> = {
  HIGH: "Haute",
  MEDIUM: "Moyenne",
  LOW: "Basse",
};
export const PRIORITY_BADGES: Record<PriorityValue, Badge> = {
  HIGH: { label: "Haute", classes: "bg-rose-500/15 text-rose-300" },
  MEDIUM: { label: "Moyenne", classes: "bg-amber-500/15 text-amber-300" },
  LOW: { label: "Basse", classes: "bg-slate-500/15 text-slate-300" },
};

// ── Statut de contact (PersonResource, Organization) ────────────────────────
export const CONTACT_STATUS_VALUES = [
  "TO_CONTACT",
  "CONTACTED",
  "RESPONDED",
  "PARTNER",
  "NOT_RELEVANT",
] as const;
export type ContactStatusValue = (typeof CONTACT_STATUS_VALUES)[number];
export const CONTACT_STATUS_LABELS: Record<ContactStatusValue, string> = {
  TO_CONTACT: "À contacter",
  CONTACTED: "Contacté",
  RESPONDED: "A répondu",
  PARTNER: "Partenaire",
  NOT_RELEVANT: "Non pertinent",
};
export const CONTACT_STATUS_BADGES: Record<ContactStatusValue, Badge> = {
  TO_CONTACT: { label: "À contacter", classes: "bg-sky-500/15 text-sky-300" },
  CONTACTED: { label: "Contacté", classes: "bg-amber-500/15 text-amber-300" },
  RESPONDED: { label: "A répondu", classes: "bg-violet-500/15 text-violet-300" },
  PARTNER: { label: "Partenaire", classes: "bg-emerald-500/15 text-emerald-300" },
  NOT_RELEVANT: { label: "Non pertinent", classes: "bg-slate-500/15 text-slate-400" },
};

// ── Type d'organisation ─────────────────────────────────────────────────────
export const ORGANIZATION_TYPE_VALUES = [
  "UNIVERSITY",
  "RESEARCH_CENTER",
  "NGO",
  "COMMUNITY",
  "MEDIA",
  "GOVERNMENT",
  "COMPANY",
  "OTHER",
] as const;
export type OrganizationTypeValue = (typeof ORGANIZATION_TYPE_VALUES)[number];
export const ORGANIZATION_TYPE_LABELS: Record<OrganizationTypeValue, string> = {
  UNIVERSITY: "Université",
  RESEARCH_CENTER: "Centre de recherche",
  NGO: "ONG",
  COMMUNITY: "Communauté",
  MEDIA: "Média",
  GOVERNMENT: "Gouvernement",
  COMPANY: "Entreprise",
  OTHER: "Autre",
};

// ── Type de ressource linguistique ──────────────────────────────────────────
export const LINGUISTIC_RESOURCE_TYPE_VALUES = [
  "ORTHOGRAPHY_GUIDE",
  "DICTIONARY",
  "LEXICON",
  "GRAMMAR",
  "RESEARCH_PAPER",
  "THESIS",
  "ARTICLE",
  "EDUCATIONAL_MATERIAL",
  "CORPUS",
  "AUDIO_ARCHIVE",
  "OTHER",
] as const;
export type LinguisticResourceTypeValue =
  (typeof LINGUISTIC_RESOURCE_TYPE_VALUES)[number];
export const LINGUISTIC_RESOURCE_TYPE_LABELS: Record<
  LinguisticResourceTypeValue,
  string
> = {
  ORTHOGRAPHY_GUIDE: "Guide orthographique",
  DICTIONARY: "Dictionnaire",
  LEXICON: "Lexique",
  GRAMMAR: "Grammaire",
  RESEARCH_PAPER: "Article scientifique",
  THESIS: "Thèse",
  ARTICLE: "Article",
  EDUCATIONAL_MATERIAL: "Matériel pédagogique",
  CORPUS: "Corpus",
  AUDIO_ARCHIVE: "Archive audio",
  OTHER: "Autre",
};

// ── Statut de ressource ─────────────────────────────────────────────────────
export const RESOURCE_STATUS_VALUES = [
  "TO_REVIEW",
  "VALIDATED",
  "REJECTED",
  "ARCHIVED",
] as const;
export type ResourceStatusValue = (typeof RESOURCE_STATUS_VALUES)[number];
export const RESOURCE_STATUS_LABELS: Record<ResourceStatusValue, string> = {
  TO_REVIEW: "À examiner",
  VALIDATED: "Validée",
  REJECTED: "Rejetée",
  ARCHIVED: "Archivée",
};
export const RESOURCE_STATUS_BADGES: Record<ResourceStatusValue, Badge> = {
  TO_REVIEW: { label: "À examiner", classes: "bg-amber-500/15 text-amber-300" },
  VALIDATED: { label: "Validée", classes: "bg-emerald-500/15 text-emerald-300" },
  REJECTED: { label: "Rejetée", classes: "bg-rose-500/15 text-rose-300" },
  ARCHIVED: { label: "Archivée", classes: "bg-slate-500/15 text-slate-400" },
};

// ── Type de dataset ─────────────────────────────────────────────────────────
export const DATASET_TYPE_VALUES = [
  "TEXT",
  "AUDIO",
  "PARALLEL_CORPUS",
  "SPEECH_CORPUS",
  "DICTIONARY",
  "ANNOTATED_DATASET",
  "OTHER",
] as const;
export type DatasetTypeValue = (typeof DATASET_TYPE_VALUES)[number];
export const DATASET_TYPE_LABELS: Record<DatasetTypeValue, string> = {
  TEXT: "Texte",
  AUDIO: "Audio",
  PARALLEL_CORPUS: "Corpus parallèle",
  SPEECH_CORPUS: "Corpus de parole",
  DICTIONARY: "Dictionnaire",
  ANNOTATED_DATASET: "Dataset annoté",
  OTHER: "Autre",
};

// ── Utilisabilité (Dataset) ─────────────────────────────────────────────────
export const USABILITY_VALUES = ["HIGH", "MEDIUM", "LOW", "UNKNOWN"] as const;
export type UsabilityValue = (typeof USABILITY_VALUES)[number];
export const USABILITY_LABELS: Record<UsabilityValue, string> = {
  HIGH: "Élevée",
  MEDIUM: "Moyenne",
  LOW: "Faible",
  UNKNOWN: "Inconnue",
};
export const USABILITY_BADGES: Record<UsabilityValue, Badge> = {
  HIGH: { label: "Élevée", classes: "bg-emerald-500/15 text-emerald-300" },
  MEDIUM: { label: "Moyenne", classes: "bg-amber-500/15 text-amber-300" },
  LOW: { label: "Faible", classes: "bg-rose-500/15 text-rose-300" },
  UNKNOWN: { label: "Inconnue", classes: "bg-slate-500/15 text-slate-400" },
};

// ── Cible de relance (OutreachLog) ──────────────────────────────────────────
export const OUTREACH_TARGET_TYPE_VALUES = ["PERSON", "ORGANIZATION"] as const;
export type OutreachTargetTypeValue =
  (typeof OUTREACH_TARGET_TYPE_VALUES)[number];
export const OUTREACH_TARGET_TYPE_LABELS: Record<
  OutreachTargetTypeValue,
  string
> = {
  PERSON: "Personne",
  ORGANIZATION: "Organisation",
};

// ── Canal de contact ────────────────────────────────────────────────────────
export const OUTREACH_CHANNEL_VALUES = [
  "EMAIL",
  "PHONE",
  "WHATSAPP",
  "LINKEDIN",
  "IN_PERSON",
  "OTHER",
] as const;
export type OutreachChannelValue = (typeof OUTREACH_CHANNEL_VALUES)[number];
export const OUTREACH_CHANNEL_LABELS: Record<OutreachChannelValue, string> = {
  EMAIL: "E-mail",
  PHONE: "Téléphone",
  WHATSAPP: "WhatsApp",
  LINKEDIN: "LinkedIn",
  IN_PERSON: "En personne",
  OTHER: "Autre",
};

// ── Statut de réponse (OutreachLog) ─────────────────────────────────────────
export const RESPONSE_STATUS_VALUES = [
  "NO_RESPONSE",
  "RESPONDED",
  "INTERESTED",
  "NOT_INTERESTED",
  "FOLLOW_UP_NEEDED",
] as const;
export type ResponseStatusValue = (typeof RESPONSE_STATUS_VALUES)[number];
export const RESPONSE_STATUS_LABELS: Record<ResponseStatusValue, string> = {
  NO_RESPONSE: "Pas de réponse",
  RESPONDED: "A répondu",
  INTERESTED: "Intéressé",
  NOT_INTERESTED: "Pas intéressé",
  FOLLOW_UP_NEEDED: "Relance nécessaire",
};
export const RESPONSE_STATUS_BADGES: Record<ResponseStatusValue, Badge> = {
  NO_RESPONSE: { label: "Pas de réponse", classes: "bg-slate-500/15 text-slate-400" },
  RESPONDED: { label: "A répondu", classes: "bg-violet-500/15 text-violet-300" },
  INTERESTED: { label: "Intéressé", classes: "bg-emerald-500/15 text-emerald-300" },
  NOT_INTERESTED: { label: "Pas intéressé", classes: "bg-rose-500/15 text-rose-300" },
  FOLLOW_UP_NEEDED: { label: "Relance", classes: "bg-amber-500/15 text-amber-300" },
};

// ── Tâche : type lié & statut ───────────────────────────────────────────────
export const CRM_TASK_RELATED_TYPE_VALUES = [
  "PERSON",
  "ORGANIZATION",
  "RESOURCE",
  "DATASET",
  "OTHER",
] as const;
export type CrmTaskRelatedTypeValue =
  (typeof CRM_TASK_RELATED_TYPE_VALUES)[number];
export const CRM_TASK_RELATED_TYPE_LABELS: Record<
  CrmTaskRelatedTypeValue,
  string
> = {
  PERSON: "Personne",
  ORGANIZATION: "Organisation",
  RESOURCE: "Ressource",
  DATASET: "Dataset",
  OTHER: "Autre",
};

export const CRM_TASK_STATUS_VALUES = [
  "TODO",
  "IN_PROGRESS",
  "DONE",
  "CANCELLED",
] as const;
export type CrmTaskStatusValue = (typeof CRM_TASK_STATUS_VALUES)[number];
export const CRM_TASK_STATUS_LABELS: Record<CrmTaskStatusValue, string> = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminée",
  CANCELLED: "Annulée",
};
export const CRM_TASK_STATUS_BADGES: Record<CrmTaskStatusValue, Badge> = {
  TODO: { label: "À faire", classes: "bg-sky-500/15 text-sky-300" },
  IN_PROGRESS: { label: "En cours", classes: "bg-amber-500/15 text-amber-300" },
  DONE: { label: "Terminée", classes: "bg-emerald-500/15 text-emerald-300" },
  CANCELLED: { label: "Annulée", classes: "bg-slate-500/15 text-slate-400" },
};

// ── Recherche : fréquence ───────────────────────────────────────────────────
export const RESEARCH_FREQUENCY_VALUES = ["DAILY", "WEEKLY", "MONTHLY"] as const;
export type ResearchFrequencyValue =
  (typeof RESEARCH_FREQUENCY_VALUES)[number];
export const RESEARCH_FREQUENCY_LABELS: Record<ResearchFrequencyValue, string> =
  {
    DAILY: "Quotidienne",
    WEEKLY: "Hebdomadaire",
    MONTHLY: "Mensuelle",
  };

// ── Découvertes : statut ────────────────────────────────────────────────────
export const FINDING_STATUS_VALUES = [
  "NEW",
  "REVIEWED",
  "IMPORTED",
  "REJECTED",
] as const;
export type FindingStatusValue = (typeof FINDING_STATUS_VALUES)[number];
export const FINDING_STATUS_LABELS: Record<FindingStatusValue, string> = {
  NEW: "Nouvelle",
  REVIEWED: "Revue",
  IMPORTED: "Importée",
  REJECTED: "Rejetée",
};
export const FINDING_STATUS_BADGES: Record<FindingStatusValue, Badge> = {
  NEW: { label: "Nouvelle", classes: "bg-sky-500/15 text-sky-300" },
  REVIEWED: { label: "Revue", classes: "bg-amber-500/15 text-amber-300" },
  IMPORTED: { label: "Importée", classes: "bg-emerald-500/15 text-emerald-300" },
  REJECTED: { label: "Rejetée", classes: "bg-rose-500/15 text-rose-300" },
};

// ── Découvertes : type détecté ──────────────────────────────────────────────
export const DETECTED_TYPE_VALUES = [
  "PERSON",
  "ORGANIZATION",
  "RESOURCE",
  "DATASET",
  "FUNDING",
  "MEDIA",
  "OTHER",
] as const;
export type DetectedTypeValue = (typeof DETECTED_TYPE_VALUES)[number];
export const DETECTED_TYPE_LABELS: Record<DetectedTypeValue, string> = {
  PERSON: "Personne",
  ORGANIZATION: "Organisation",
  RESOURCE: "Ressource",
  DATASET: "Dataset",
  FUNDING: "Financement",
  MEDIA: "Média",
  OTHER: "Autre",
};
