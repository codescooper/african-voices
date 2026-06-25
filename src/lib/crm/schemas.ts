import { z } from "zod";
import {
  PRIORITY_VALUES,
  CONTACT_STATUS_VALUES,
  ORGANIZATION_TYPE_VALUES,
  LINGUISTIC_RESOURCE_TYPE_VALUES,
  RESOURCE_STATUS_VALUES,
  DATASET_TYPE_VALUES,
  USABILITY_VALUES,
  OUTREACH_TARGET_TYPE_VALUES,
  OUTREACH_CHANNEL_VALUES,
  RESPONSE_STATUS_VALUES,
  CRM_TASK_RELATED_TYPE_VALUES,
  CRM_TASK_STATUS_VALUES,
  RESEARCH_FREQUENCY_VALUES,
  FINDING_STATUS_VALUES,
  DETECTED_TYPE_VALUES,
} from "./options";

// ── Helpers de champs ───────────────────────────────────────────────────────
// Une chaîne facultative : trim, plafond de longueur, "" → null. Absente → null.
// Le formulaire CRM soumet TOUJOURS l'objet complet (POST comme PATCH), donc
// traiter une valeur absente comme null est correct et évite l'usine à gaz du
// `.partial()`.
const optStr = (max = 2000) =>
  z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined) return null;
      const t = v.trim();
      return t === "" ? null : t;
    })
    .pipe(z.string().max(max, `Trop long (max ${max} caractères).`).nullable());

// Une chaîne obligatoire (titre, nom…).
const reqStr = (max = 200, label = "Ce champ") =>
  z
    .string({ required_error: `${label} est requis.` })
    .trim()
    .min(1, `${label} est requis.`)
    .max(max, `${label} : trop long (max ${max} caractères).`);

// Un entier facultatif (ex. année). "" / absent → null.
const optInt = (min: number, max: number) =>
  z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((v, ctx) => {
      if (v === null || v === undefined || (typeof v === "string" && v.trim() === ""))
        return null;
      const n = typeof v === "number" ? v : Number(String(v).trim());
      if (!Number.isFinite(n)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Nombre invalide." });
        return z.NEVER;
      }
      const i = Math.trunc(n);
      if (i < min || i > max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Doit être entre ${min} et ${max}.`,
        });
        return z.NEVER;
      }
      return i;
    });

// Une date facultative (ISO ou "YYYY-MM-DD"). "" / absent → null.
const optDate = () =>
  z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v, ctx) => {
      if (v === null || v === undefined || v.trim() === "") return null;
      const d = new Date(v);
      if (Number.isNaN(d.getTime())) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Date invalide." });
        return z.NEVER;
      }
      return d;
    });

// Une URL facultative.
const optUrl = () =>
  z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined) return null;
      const t = v.trim();
      return t === "" ? null : t;
    })
    .pipe(z.string().url("URL invalide.").max(1000).nullable());

// Un e-mail facultatif. On valide le format mais on n'affirme jamais qu'il est
// « vérifié » (la vérification reste manuelle).
const optEmail = () =>
  z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined) return null;
      const t = v.trim();
      return t === "" ? null : t;
    })
    .pipe(z.string().email("E-mail invalide.").max(320).nullable());

// ── Schémas par entité (POST = PATCH : le formulaire envoie tout l'objet) ────

export const personResourceSchema = z.object({
  fullName: reqStr(200, "Le nom complet"),
  title: optStr(120),
  role: optStr(300),
  expertise: optStr(500),
  institution: optStr(300),
  country: optStr(120),
  city: optStr(120),
  email: optEmail(),
  phone: optStr(60),
  website: optUrl(),
  linkedin: optStr(300),
  priority: z.enum(PRIORITY_VALUES),
  status: z.enum(CONTACT_STATUS_VALUES),
  sourceUrl: optUrl(),
  sourceNotes: optStr(2000),
  notes: optStr(5000),
});

export const organizationSchema = z.object({
  name: reqStr(200, "Le nom"),
  type: z.enum(ORGANIZATION_TYPE_VALUES),
  country: optStr(120),
  city: optStr(120),
  website: optUrl(),
  email: optEmail(),
  phone: optStr(60),
  relevance: optStr(2000),
  priority: z.enum(PRIORITY_VALUES),
  status: z.enum(CONTACT_STATUS_VALUES),
  sourceUrl: optUrl(),
  sourceNotes: optStr(2000),
  notes: optStr(5000),
});

export const linguisticResourceSchema = z.object({
  title: reqStr(300, "Le titre"),
  type: z.enum(LINGUISTIC_RESOURCE_TYPE_VALUES),
  language: optStr(120),
  country: optStr(120),
  author: optStr(300),
  year: optInt(0, 3000),
  source: optStr(300),
  url: optUrl(),
  license: optStr(200),
  relevance: optStr(2000),
  status: z.enum(RESOURCE_STATUS_VALUES),
  notes: optStr(5000),
});

export const datasetSchema = z.object({
  name: reqStr(200, "Le nom"),
  language: optStr(200),
  type: z.enum(DATASET_TYPE_VALUES),
  source: optStr(300),
  license: optStr(200),
  url: optUrl(),
  size: optStr(120),
  format: optStr(120),
  usability: z.enum(USABILITY_VALUES),
  notes: optStr(5000),
});

export const outreachLogSchema = z.object({
  targetType: z.enum(OUTREACH_TARGET_TYPE_VALUES),
  targetId: reqStr(120, "La cible"),
  // null → undefined : laisse Prisma appliquer @default(now()) si vide
  // (la colonne contactDate est non-nullable).
  contactDate: optDate().transform((v) => v ?? undefined),
  channel: z.enum(OUTREACH_CHANNEL_VALUES),
  subject: optStr(300),
  message: optStr(5000),
  responseStatus: z.enum(RESPONSE_STATUS_VALUES),
  nextAction: optStr(500),
  nextFollowUpDate: optDate(),
  notes: optStr(2000),
});

export const crmTaskSchema = z.object({
  title: reqStr(300, "Le titre"),
  description: optStr(5000),
  relatedType: z
    .union([z.enum(CRM_TASK_RELATED_TYPE_VALUES), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === undefined ? null : v)),
  relatedId: optStr(120),
  priority: z.enum(PRIORITY_VALUES),
  status: z.enum(CRM_TASK_STATUS_VALUES),
  dueDate: optDate(),
});

export const researchQuerySchema = z.object({
  query: reqStr(300, "La requête"),
  category: optStr(120),
  frequency: z.enum(RESEARCH_FREQUENCY_VALUES),
  // Coercition robuste : "false"/"0"/"" → false (z.coerce.boolean traiterait
  // toute chaîne non vide, dont "false", comme true).
  isActive: z
    .union([z.boolean(), z.string(), z.number(), z.null(), z.undefined()])
    .transform((v) => {
      if (typeof v === "boolean") return v;
      if (typeof v === "number") return v !== 0;
      if (typeof v === "string")
        return ["true", "1", "on", "yes"].includes(v.trim().toLowerCase());
      return false;
    }),
  notes: optStr(2000),
});

export const researchFindingSchema = z.object({
  title: reqStr(500, "Le titre"),
  url: z.string().trim().url("URL invalide.").max(1000),
  snippet: optStr(2000),
  sourceName: optStr(200),
  detectedType: z.enum(DETECTED_TYPE_VALUES),
  relevanceScore: optInt(0, 100).transform((v) => v ?? 0),
  status: z.enum(FINDING_STATUS_VALUES),
  notes: optStr(2000),
});

// Réglages (settings). La clé API peut arriver masquée → gérée côté route.
export const settingsSchema = z.object({
  provider: z.enum(["mistral", "serpapi", "tavily", "brave", "bing", "manual"]),
  apiKey: z.string().max(500).optional(),
  model: optStr(120),
});

export type PersonResourceInput = z.infer<typeof personResourceSchema>;
export type OrganizationInput = z.infer<typeof organizationSchema>;
export type LinguisticResourceInput = z.infer<typeof linguisticResourceSchema>;
export type DatasetInput = z.infer<typeof datasetSchema>;
export type OutreachLogInput = z.infer<typeof outreachLogSchema>;
export type CrmTaskInput = z.infer<typeof crmTaskSchema>;
export type ResearchQueryInput = z.infer<typeof researchQuerySchema>;
export type ResearchFindingInput = z.infer<typeof researchFindingSchema>;
