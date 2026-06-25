// Configuration d'affichage du CRM (client-safe : données pures, aucun import
// Prisma). Source unique pour les tableaux (colonnes, filtres) et les
// formulaires (champs) de chaque entité.

import {
  type Badge,
  type Option,
  toOptions,
  PRIORITY_VALUES,
  PRIORITY_LABELS,
  PRIORITY_BADGES,
  CONTACT_STATUS_VALUES,
  CONTACT_STATUS_LABELS,
  CONTACT_STATUS_BADGES,
  ORGANIZATION_TYPE_VALUES,
  ORGANIZATION_TYPE_LABELS,
  LINGUISTIC_RESOURCE_TYPE_VALUES,
  LINGUISTIC_RESOURCE_TYPE_LABELS,
  RESOURCE_STATUS_VALUES,
  RESOURCE_STATUS_LABELS,
  RESOURCE_STATUS_BADGES,
  DATASET_TYPE_VALUES,
  DATASET_TYPE_LABELS,
  USABILITY_VALUES,
  USABILITY_LABELS,
  USABILITY_BADGES,
  OUTREACH_TARGET_TYPE_VALUES,
  OUTREACH_TARGET_TYPE_LABELS,
  OUTREACH_CHANNEL_VALUES,
  OUTREACH_CHANNEL_LABELS,
  RESPONSE_STATUS_VALUES,
  RESPONSE_STATUS_LABELS,
  RESPONSE_STATUS_BADGES,
  CRM_TASK_RELATED_TYPE_VALUES,
  CRM_TASK_RELATED_TYPE_LABELS,
  CRM_TASK_STATUS_VALUES,
  CRM_TASK_STATUS_LABELS,
  CRM_TASK_STATUS_BADGES,
  RESEARCH_FREQUENCY_VALUES,
  RESEARCH_FREQUENCY_LABELS,
  FINDING_STATUS_VALUES,
  FINDING_STATUS_LABELS,
  FINDING_STATUS_BADGES,
  DETECTED_TYPE_VALUES,
  DETECTED_TYPE_LABELS,
} from "./options";

export type CrmFieldType =
  | "text"
  | "textarea"
  | "email"
  | "url"
  | "tel"
  | "number"
  | "date"
  | "select"
  | "checkbox";

export interface CrmField {
  name: string;
  label: string;
  type: CrmFieldType;
  options?: Option[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  fullWidth?: boolean;
  allowEmpty?: boolean; // select : ajoute une option vide "—"
  defaultValue?: string | boolean;
}

export type CrmColumnKind =
  | "text"
  | "badge"
  | "label"
  | "date"
  | "datetime"
  | "link"
  | "email"
  | "bool";

export interface CrmColumn {
  key: string;
  label: string;
  kind?: CrmColumnKind;
  badges?: Record<string, Badge>;
  labels?: Record<string, string>;
  truncate?: boolean;
}

export interface CrmFilter {
  key: string;
  label: string;
  options: Option[];
}

export interface CrmEntityUi {
  key: string;
  title: string;
  singular: string;
  searchPlaceholder: string;
  columns: CrmColumn[];
  fields: CrmField[];
  filters: CrmFilter[];
  defaultSort: { field: string; order: "asc" | "desc" };
}

const priorityOptions = toOptions(PRIORITY_VALUES, PRIORITY_LABELS);
const contactStatusOptions = toOptions(CONTACT_STATUS_VALUES, CONTACT_STATUS_LABELS);
const orgTypeOptions = toOptions(ORGANIZATION_TYPE_VALUES, ORGANIZATION_TYPE_LABELS);
const resTypeOptions = toOptions(LINGUISTIC_RESOURCE_TYPE_VALUES, LINGUISTIC_RESOURCE_TYPE_LABELS);
const resStatusOptions = toOptions(RESOURCE_STATUS_VALUES, RESOURCE_STATUS_LABELS);
const datasetTypeOptions = toOptions(DATASET_TYPE_VALUES, DATASET_TYPE_LABELS);
const usabilityOptions = toOptions(USABILITY_VALUES, USABILITY_LABELS);
const targetTypeOptions = toOptions(OUTREACH_TARGET_TYPE_VALUES, OUTREACH_TARGET_TYPE_LABELS);
const channelOptions = toOptions(OUTREACH_CHANNEL_VALUES, OUTREACH_CHANNEL_LABELS);
const responseStatusOptions = toOptions(RESPONSE_STATUS_VALUES, RESPONSE_STATUS_LABELS);
const taskRelatedOptions = toOptions(CRM_TASK_RELATED_TYPE_VALUES, CRM_TASK_RELATED_TYPE_LABELS);
const taskStatusOptions = toOptions(CRM_TASK_STATUS_VALUES, CRM_TASK_STATUS_LABELS);
const frequencyOptions = toOptions(RESEARCH_FREQUENCY_VALUES, RESEARCH_FREQUENCY_LABELS);
const findingStatusOptions = toOptions(FINDING_STATUS_VALUES, FINDING_STATUS_LABELS);
const detectedTypeOptions = toOptions(DETECTED_TYPE_VALUES, DETECTED_TYPE_LABELS);

export const CRM_ENTITIES_UI: Record<string, CrmEntityUi> = {
  people: {
    key: "people",
    title: "Personnes ressources",
    singular: "Personne",
    searchPlaceholder: "Nom, rôle, institution, expertise…",
    defaultSort: { field: "createdAt", order: "desc" },
    columns: [
      { key: "fullName", label: "Nom", truncate: true },
      { key: "role", label: "Rôle", truncate: true },
      { key: "institution", label: "Institution", truncate: true },
      { key: "country", label: "Pays" },
      { key: "priority", label: "Priorité", kind: "badge", badges: PRIORITY_BADGES },
      { key: "status", label: "Statut", kind: "badge", badges: CONTACT_STATUS_BADGES },
    ],
    filters: [
      { key: "status", label: "Statut", options: contactStatusOptions },
      { key: "priority", label: "Priorité", options: priorityOptions },
    ],
    fields: [
      { name: "fullName", label: "Nom complet", type: "text", required: true, fullWidth: true },
      { name: "title", label: "Titre / civilité", type: "text" },
      { name: "role", label: "Rôle / fonction", type: "text" },
      { name: "expertise", label: "Expertise", type: "text", fullWidth: true },
      { name: "institution", label: "Institution", type: "text", fullWidth: true },
      { name: "country", label: "Pays", type: "text" },
      { name: "city", label: "Ville", type: "text" },
      { name: "email", label: "E-mail", type: "email" },
      { name: "phone", label: "Téléphone", type: "tel" },
      { name: "website", label: "Site web", type: "url" },
      { name: "linkedin", label: "LinkedIn", type: "text" },
      { name: "priority", label: "Priorité", type: "select", options: priorityOptions, defaultValue: "MEDIUM" },
      { name: "status", label: "Statut", type: "select", options: contactStatusOptions, defaultValue: "TO_CONTACT" },
      { name: "sourceUrl", label: "URL source", type: "url", fullWidth: true },
      { name: "sourceNotes", label: "Notes sur la source", type: "textarea", fullWidth: true },
      { name: "notes", label: "Notes", type: "textarea", fullWidth: true },
    ],
  },

  organizations: {
    key: "organizations",
    title: "Organisations",
    singular: "Organisation",
    searchPlaceholder: "Nom, pays, pertinence…",
    defaultSort: { field: "createdAt", order: "desc" },
    columns: [
      { key: "name", label: "Nom", truncate: true },
      { key: "type", label: "Type", kind: "label", labels: ORGANIZATION_TYPE_LABELS },
      { key: "country", label: "Pays" },
      { key: "priority", label: "Priorité", kind: "badge", badges: PRIORITY_BADGES },
      { key: "status", label: "Statut", kind: "badge", badges: CONTACT_STATUS_BADGES },
    ],
    filters: [
      { key: "status", label: "Statut", options: contactStatusOptions },
      { key: "priority", label: "Priorité", options: priorityOptions },
      { key: "type", label: "Type", options: orgTypeOptions },
    ],
    fields: [
      { name: "name", label: "Nom", type: "text", required: true, fullWidth: true },
      { name: "type", label: "Type", type: "select", options: orgTypeOptions, defaultValue: "OTHER" },
      { name: "country", label: "Pays", type: "text" },
      { name: "city", label: "Ville", type: "text" },
      { name: "website", label: "Site web", type: "url" },
      { name: "email", label: "E-mail", type: "email" },
      { name: "phone", label: "Téléphone", type: "tel" },
      { name: "relevance", label: "Pertinence", type: "textarea", fullWidth: true },
      { name: "priority", label: "Priorité", type: "select", options: priorityOptions, defaultValue: "MEDIUM" },
      { name: "status", label: "Statut", type: "select", options: contactStatusOptions, defaultValue: "TO_CONTACT" },
      { name: "sourceUrl", label: "URL source", type: "url", fullWidth: true },
      { name: "sourceNotes", label: "Notes sur la source", type: "textarea", fullWidth: true },
      { name: "notes", label: "Notes", type: "textarea", fullWidth: true },
    ],
  },

  resources: {
    key: "resources",
    title: "Ressources linguistiques",
    singular: "Ressource",
    searchPlaceholder: "Titre, langue, auteur, source…",
    defaultSort: { field: "createdAt", order: "desc" },
    columns: [
      { key: "title", label: "Titre", truncate: true },
      { key: "type", label: "Type", kind: "label", labels: LINGUISTIC_RESOURCE_TYPE_LABELS },
      { key: "language", label: "Langue" },
      { key: "author", label: "Auteur", truncate: true },
      { key: "status", label: "Statut", kind: "badge", badges: RESOURCE_STATUS_BADGES },
    ],
    filters: [
      { key: "status", label: "Statut", options: resStatusOptions },
      { key: "type", label: "Type", options: resTypeOptions },
    ],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, fullWidth: true },
      { name: "type", label: "Type", type: "select", options: resTypeOptions, defaultValue: "OTHER" },
      { name: "language", label: "Langue", type: "text" },
      { name: "country", label: "Pays", type: "text" },
      { name: "author", label: "Auteur", type: "text" },
      { name: "year", label: "Année", type: "number" },
      { name: "source", label: "Source", type: "text" },
      { name: "url", label: "URL", type: "url", fullWidth: true },
      { name: "license", label: "Licence", type: "text" },
      { name: "relevance", label: "Pertinence", type: "textarea", fullWidth: true },
      { name: "status", label: "Statut", type: "select", options: resStatusOptions, defaultValue: "TO_REVIEW" },
      { name: "notes", label: "Notes", type: "textarea", fullWidth: true },
    ],
  },

  datasets: {
    key: "datasets",
    title: "Datasets",
    singular: "Dataset",
    searchPlaceholder: "Nom, langue, source, format…",
    defaultSort: { field: "createdAt", order: "desc" },
    columns: [
      { key: "name", label: "Nom", truncate: true },
      { key: "type", label: "Type", kind: "label", labels: DATASET_TYPE_LABELS },
      { key: "language", label: "Langue" },
      { key: "usability", label: "Utilisabilité", kind: "badge", badges: USABILITY_BADGES },
    ],
    filters: [
      { key: "usability", label: "Utilisabilité", options: usabilityOptions },
      { key: "type", label: "Type", options: datasetTypeOptions },
    ],
    fields: [
      { name: "name", label: "Nom", type: "text", required: true, fullWidth: true },
      { name: "language", label: "Langue", type: "text" },
      { name: "type", label: "Type", type: "select", options: datasetTypeOptions, defaultValue: "OTHER" },
      { name: "source", label: "Source", type: "text" },
      { name: "license", label: "Licence", type: "text" },
      { name: "url", label: "URL", type: "url", fullWidth: true },
      { name: "size", label: "Taille", type: "text", placeholder: "ex. 1.2 Go, 50k phrases" },
      { name: "format", label: "Format", type: "text" },
      { name: "usability", label: "Utilisabilité", type: "select", options: usabilityOptions, defaultValue: "UNKNOWN" },
      { name: "notes", label: "Notes", type: "textarea", fullWidth: true },
    ],
  },

  outreach: {
    key: "outreach",
    title: "Historique de contact",
    singular: "Relance",
    searchPlaceholder: "Sujet, message, action…",
    defaultSort: { field: "contactDate", order: "desc" },
    columns: [
      { key: "targetType", label: "Cible", kind: "label", labels: OUTREACH_TARGET_TYPE_LABELS },
      { key: "subject", label: "Sujet", truncate: true },
      { key: "channel", label: "Canal", kind: "label", labels: OUTREACH_CHANNEL_LABELS },
      { key: "contactDate", label: "Date", kind: "date" },
      { key: "responseStatus", label: "Réponse", kind: "badge", badges: RESPONSE_STATUS_BADGES },
      { key: "nextFollowUpDate", label: "Relance le", kind: "date" },
    ],
    filters: [
      { key: "targetType", label: "Cible", options: targetTypeOptions },
      { key: "channel", label: "Canal", options: channelOptions },
      { key: "responseStatus", label: "Réponse", options: responseStatusOptions },
    ],
    fields: [
      { name: "targetType", label: "Type de cible", type: "select", options: targetTypeOptions, defaultValue: "PERSON" },
      { name: "targetId", label: "ID de la cible", type: "text", required: true, fullWidth: true, help: "Collez l'identifiant de la personne ou de l'organisation (visible dans sa fiche)." },
      { name: "contactDate", label: "Date de contact", type: "date" },
      { name: "channel", label: "Canal", type: "select", options: channelOptions, defaultValue: "EMAIL" },
      { name: "subject", label: "Sujet", type: "text", fullWidth: true },
      { name: "message", label: "Message", type: "textarea", fullWidth: true },
      { name: "responseStatus", label: "Statut de réponse", type: "select", options: responseStatusOptions, defaultValue: "NO_RESPONSE" },
      { name: "nextAction", label: "Prochaine action", type: "text", fullWidth: true },
      { name: "nextFollowUpDate", label: "Date de relance", type: "date" },
      { name: "notes", label: "Notes", type: "textarea", fullWidth: true },
    ],
  },

  tasks: {
    key: "tasks",
    title: "Tâches de suivi",
    singular: "Tâche",
    searchPlaceholder: "Titre, description…",
    defaultSort: { field: "createdAt", order: "desc" },
    columns: [
      { key: "title", label: "Titre", truncate: true },
      { key: "priority", label: "Priorité", kind: "badge", badges: PRIORITY_BADGES },
      { key: "status", label: "Statut", kind: "badge", badges: CRM_TASK_STATUS_BADGES },
      { key: "dueDate", label: "Échéance", kind: "date" },
      { key: "relatedType", label: "Lié à", kind: "label", labels: CRM_TASK_RELATED_TYPE_LABELS },
    ],
    filters: [
      { key: "status", label: "Statut", options: taskStatusOptions },
      { key: "priority", label: "Priorité", options: priorityOptions },
      { key: "relatedType", label: "Lié à", options: taskRelatedOptions },
    ],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, fullWidth: true },
      { name: "description", label: "Description", type: "textarea", fullWidth: true },
      { name: "relatedType", label: "Type lié", type: "select", options: taskRelatedOptions, allowEmpty: true },
      { name: "relatedId", label: "ID lié", type: "text", help: "Optionnel : identifiant de l'entité concernée." },
      { name: "priority", label: "Priorité", type: "select", options: priorityOptions, defaultValue: "MEDIUM" },
      { name: "status", label: "Statut", type: "select", options: taskStatusOptions, defaultValue: "TODO" },
      { name: "dueDate", label: "Échéance", type: "date" },
    ],
  },

  research: {
    key: "research",
    title: "Requêtes de recherche",
    singular: "Requête",
    searchPlaceholder: "Requête, catégorie…",
    defaultSort: { field: "createdAt", order: "desc" },
    columns: [
      { key: "query", label: "Requête", truncate: true },
      { key: "category", label: "Catégorie" },
      { key: "frequency", label: "Fréquence", kind: "label", labels: RESEARCH_FREQUENCY_LABELS },
      { key: "isActive", label: "Active", kind: "bool" },
      { key: "lastRunAt", label: "Dernier run", kind: "datetime" },
    ],
    filters: [
      { key: "frequency", label: "Fréquence", options: frequencyOptions },
      {
        key: "isActive",
        label: "Active",
        options: [
          { value: "true", label: "Active" },
          { value: "false", label: "Inactive" },
        ],
      },
    ],
    fields: [
      { name: "query", label: "Requête", type: "text", required: true, fullWidth: true },
      { name: "category", label: "Catégorie", type: "text" },
      { name: "frequency", label: "Fréquence", type: "select", options: frequencyOptions, defaultValue: "DAILY" },
      { name: "isActive", label: "Active", type: "checkbox", defaultValue: true },
      { name: "notes", label: "Notes", type: "textarea", fullWidth: true },
    ],
  },

  findings: {
    key: "findings",
    title: "Découvertes web",
    singular: "Découverte",
    searchPlaceholder: "Titre, URL, source…",
    defaultSort: { field: "createdAt", order: "desc" },
    columns: [
      { key: "title", label: "Titre", truncate: true },
      { key: "detectedType", label: "Type", kind: "label", labels: DETECTED_TYPE_LABELS },
      { key: "sourceName", label: "Source", truncate: true },
      { key: "relevanceScore", label: "Score" },
      { key: "status", label: "Statut", kind: "badge", badges: FINDING_STATUS_BADGES },
      { key: "url", label: "Lien", kind: "link" },
    ],
    filters: [
      { key: "status", label: "Statut", options: findingStatusOptions },
      { key: "detectedType", label: "Type", options: detectedTypeOptions },
    ],
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, fullWidth: true },
      { name: "url", label: "URL", type: "url", required: true, fullWidth: true },
      { name: "snippet", label: "Extrait", type: "textarea", fullWidth: true },
      { name: "sourceName", label: "Source", type: "text" },
      { name: "detectedType", label: "Type détecté", type: "select", options: detectedTypeOptions, defaultValue: "OTHER" },
      { name: "relevanceScore", label: "Score de pertinence", type: "number", defaultValue: "0" },
      { name: "status", label: "Statut", type: "select", options: findingStatusOptions, defaultValue: "NEW" },
      { name: "notes", label: "Notes", type: "textarea", fullWidth: true },
    ],
  },
};

export function getEntityUi(key: string): CrmEntityUi | null {
  return CRM_ENTITIES_UI[key] ?? null;
}
