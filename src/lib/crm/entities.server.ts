import type { ZodTypeAny } from "zod";
import { prisma } from "@/lib/prisma";
import {
  personResourceSchema,
  organizationSchema,
  linguisticResourceSchema,
  datasetSchema,
  outreachLogSchema,
  crmTaskSchema,
  researchQuerySchema,
  researchFindingSchema,
} from "./schemas";

// Interface minimale d'un délégué Prisma. C'est le SEUL point où l'on accepte
// `any` : la sécurité de type est rétablie par entité via le schéma Zod et les
// mappers CSV. Voir crud.ts.
export interface CrmDelegate {
  findMany(args?: unknown): Promise<Record<string, unknown>[]>;
  count(args?: unknown): Promise<number>;
  create(args: unknown): Promise<Record<string, unknown>>;
  findUnique(args: unknown): Promise<Record<string, unknown> | null>;
  update(args: unknown): Promise<Record<string, unknown>>;
  delete(args: unknown): Promise<Record<string, unknown>>;
}

const asDelegate = (d: unknown): CrmDelegate => d as CrmDelegate;

type CsvValue = string | number | boolean | null | undefined;
// `any` volontaire : les lignes proviennent de délégués Prisma hétérogènes ;
// la sécurité de type réelle est portée par les mappers csvRow par entité.
type Row = Record<string, any>;

export interface EntityDef {
  key: string; // segment d'URL (ex. "people")
  prismaModel: string; // nom du modèle sur le client Prisma (ex. "personResource")
  delegate: CrmDelegate;
  schema: ZodTypeAny;
  searchFields: string[]; // colonnes String pour `contains`
  filterFields: string[]; // colonnes pour filtrage exact
  booleanFilterFields?: string[]; // sous-ensemble de filterFields à coercer en booléen
  sortFields: string[]; // whitelist d'ordonnancement
  defaultSort: { field: string; order: "asc" | "desc" };
  csvHeaders: string[];
  csvRow: (item: Row) => CsvValue[];
  // Nettoyage best-effort des liens polymorphes au delete (sinon orphelins).
  onDeleteCleanup?: (id: string) => Promise<void>;
}

const iso = (d: unknown): string =>
  d instanceof Date ? d.toISOString() : d ? String(d) : "";

export const ENTITIES: Record<string, EntityDef> = {
  people: {
    key: "people",
    prismaModel: "personResource",
    delegate: asDelegate(prisma.personResource),
    schema: personResourceSchema,
    searchFields: [
      "fullName",
      "title",
      "role",
      "expertise",
      "institution",
      "country",
      "city",
      "email",
      "notes",
    ],
    filterFields: ["status", "priority", "country"],
    sortFields: ["fullName", "role", "institution", "priority", "status", "country", "createdAt", "updatedAt"],
    defaultSort: { field: "createdAt", order: "desc" },
    csvHeaders: [
      "id", "fullName", "title", "role", "expertise", "institution", "country",
      "city", "email", "phone", "website", "linkedin", "priority", "status",
      "sourceUrl", "sourceNotes", "notes", "createdAt", "updatedAt",
    ],
    csvRow: (r) => [
      r.id, r.fullName, r.title, r.role, r.expertise, r.institution, r.country,
      r.city, r.email, r.phone, r.website, r.linkedin, r.priority, r.status,
      r.sourceUrl, r.sourceNotes, r.notes, iso(r.createdAt), iso(r.updatedAt),
    ],
    onDeleteCleanup: async (id) => {
      await prisma.outreachLog.deleteMany({
        where: { targetType: "PERSON", targetId: id },
      });
    },
  },

  organizations: {
    key: "organizations",
    prismaModel: "organization",
    delegate: asDelegate(prisma.organization),
    schema: organizationSchema,
    searchFields: ["name", "country", "city", "email", "relevance", "notes"],
    filterFields: ["status", "priority", "type", "country"],
    sortFields: ["name", "type", "priority", "status", "country", "createdAt", "updatedAt"],
    defaultSort: { field: "createdAt", order: "desc" },
    csvHeaders: [
      "id", "name", "type", "country", "city", "website", "email", "phone",
      "relevance", "priority", "status", "sourceUrl", "sourceNotes", "notes",
      "createdAt", "updatedAt",
    ],
    csvRow: (r) => [
      r.id, r.name, r.type, r.country, r.city, r.website, r.email, r.phone,
      r.relevance, r.priority, r.status, r.sourceUrl, r.sourceNotes, r.notes,
      iso(r.createdAt), iso(r.updatedAt),
    ],
    onDeleteCleanup: async (id) => {
      await prisma.outreachLog.deleteMany({
        where: { targetType: "ORGANIZATION", targetId: id },
      });
    },
  },

  resources: {
    key: "resources",
    prismaModel: "linguisticResource",
    delegate: asDelegate(prisma.linguisticResource),
    schema: linguisticResourceSchema,
    searchFields: ["title", "language", "country", "author", "source", "license", "relevance", "notes"],
    filterFields: ["status", "type", "language", "country"],
    sortFields: ["title", "type", "language", "author", "year", "status", "createdAt", "updatedAt"],
    defaultSort: { field: "createdAt", order: "desc" },
    csvHeaders: [
      "id", "title", "type", "language", "country", "author", "year", "source",
      "url", "license", "relevance", "status", "notes", "createdAt", "updatedAt",
    ],
    csvRow: (r) => [
      r.id, r.title, r.type, r.language, r.country, r.author, r.year, r.source,
      r.url, r.license, r.relevance, r.status, r.notes, iso(r.createdAt), iso(r.updatedAt),
    ],
  },

  datasets: {
    key: "datasets",
    prismaModel: "dataset",
    delegate: asDelegate(prisma.dataset),
    schema: datasetSchema,
    searchFields: ["name", "language", "source", "license", "format", "notes"],
    filterFields: ["usability", "type", "language"],
    sortFields: ["name", "type", "language", "usability", "createdAt", "updatedAt"],
    defaultSort: { field: "createdAt", order: "desc" },
    csvHeaders: [
      "id", "name", "language", "type", "source", "license", "url", "size",
      "format", "usability", "notes", "createdAt", "updatedAt",
    ],
    csvRow: (r) => [
      r.id, r.name, r.language, r.type, r.source, r.license, r.url, r.size,
      r.format, r.usability, r.notes, iso(r.createdAt), iso(r.updatedAt),
    ],
  },

  outreach: {
    key: "outreach",
    prismaModel: "outreachLog",
    delegate: asDelegate(prisma.outreachLog),
    schema: outreachLogSchema,
    searchFields: ["subject", "message", "nextAction", "notes", "targetId"],
    filterFields: ["targetType", "channel", "responseStatus"],
    sortFields: ["targetType", "subject", "contactDate", "nextFollowUpDate", "responseStatus", "channel", "createdAt"],
    defaultSort: { field: "contactDate", order: "desc" },
    csvHeaders: [
      "id", "targetType", "targetId", "contactDate", "channel", "subject",
      "message", "responseStatus", "nextAction", "nextFollowUpDate", "notes",
      "createdAt", "updatedAt",
    ],
    csvRow: (r) => [
      r.id, r.targetType, r.targetId, iso(r.contactDate), r.channel, r.subject,
      r.message, r.responseStatus, r.nextAction, iso(r.nextFollowUpDate), r.notes,
      iso(r.createdAt), iso(r.updatedAt),
    ],
  },

  tasks: {
    key: "tasks",
    prismaModel: "crmTask",
    delegate: asDelegate(prisma.crmTask),
    schema: crmTaskSchema,
    searchFields: ["title", "description", "relatedId"],
    filterFields: ["status", "priority", "relatedType"],
    sortFields: ["title", "priority", "status", "dueDate", "relatedType", "createdAt", "updatedAt"],
    defaultSort: { field: "createdAt", order: "desc" },
    csvHeaders: [
      "id", "title", "description", "relatedType", "relatedId", "priority",
      "status", "dueDate", "createdAt", "updatedAt",
    ],
    csvRow: (r) => [
      r.id, r.title, r.description, r.relatedType, r.relatedId, r.priority,
      r.status, iso(r.dueDate), iso(r.createdAt), iso(r.updatedAt),
    ],
  },

  research: {
    key: "research",
    prismaModel: "researchQuery",
    delegate: asDelegate(prisma.researchQuery),
    schema: researchQuerySchema,
    searchFields: ["query", "category", "notes"],
    filterFields: ["frequency", "isActive"],
    booleanFilterFields: ["isActive"],
    sortFields: ["query", "category", "frequency", "isActive", "lastRunAt", "createdAt", "updatedAt"],
    defaultSort: { field: "createdAt", order: "desc" },
    csvHeaders: [
      "id", "query", "category", "frequency", "isActive", "lastRunAt", "notes",
      "createdAt", "updatedAt",
    ],
    csvRow: (r) => [
      r.id, r.query, r.category, r.frequency, r.isActive, iso(r.lastRunAt),
      r.notes, iso(r.createdAt), iso(r.updatedAt),
    ],
  },

  findings: {
    key: "findings",
    prismaModel: "researchFinding",
    delegate: asDelegate(prisma.researchFinding),
    schema: researchFindingSchema,
    searchFields: ["title", "url", "snippet", "sourceName", "notes"],
    filterFields: ["status", "detectedType"],
    sortFields: ["title", "sourceName", "relevanceScore", "status", "detectedType", "createdAt", "updatedAt"],
    defaultSort: { field: "createdAt", order: "desc" },
    csvHeaders: [
      "id", "queryId", "title", "url", "snippet", "sourceName", "detectedType",
      "relevanceScore", "status", "importedType", "importedId", "createdAt", "updatedAt",
    ],
    csvRow: (r) => [
      r.id, r.queryId, r.title, r.url, r.snippet, r.sourceName, r.detectedType,
      r.relevanceScore, r.status, r.importedType, r.importedId, iso(r.createdAt), iso(r.updatedAt),
    ],
  },
};

export function getEntityDef(key: string): EntityDef | null {
  return ENTITIES[key] ?? null;
}
