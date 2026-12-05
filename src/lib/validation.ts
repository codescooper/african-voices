import { z } from "zod";
import { AGE_RANGE_VALUES, COUNTRY_VALUES, GENDER_VALUES } from "./constants";

// Schéma des métadonnées d'une contribution.
// Utilisé côté client (validation du formulaire) ET côté serveur (route API),
// garantissant une seule source de vérité.
export const contributionMetadataSchema = z.object({
  pseudonym: z
    .string()
    .trim()
    .min(2, "Le pseudonyme doit contenir au moins 2 caractères.")
    .max(60, "Le pseudonyme ne peut pas dépasser 60 caractères."),

  ageRange: z
    .enum(AGE_RANGE_VALUES as [string, ...string[]], {
      errorMap: () => ({ message: "Tranche d'âge invalide." }),
    })
    .refine((v) => v !== "UNDER_18", {
      message: "Pour l'instant, seules les personnes de 18 ans et plus peuvent contribuer.",
    }),

  gender: z.enum(GENDER_VALUES as [string, ...string[]], {
    errorMap: () => ({ message: "Genre invalide." }),
  }),

  country: z.enum(COUNTRY_VALUES as [string, ...string[]], {
    errorMap: () => ({ message: "Pays invalide." }),
  }),

  region: z
    .string()
    .trim()
    .max(80, "La région ne peut pas dépasser 80 caractères.")
    .optional()
    .or(z.literal("")),

  nativeLanguage: z
    .string()
    .trim()
    .min(2, "La langue maternelle est requise.")
    .max(60),

  language: z
    .string()
    .trim()
    .min(2, "La langue parlée est requise.")
    .max(60),

  transcript: z
    .string()
    .trim()
    .max(2000, "La transcription ne peut pas dépasser 2000 caractères.")
    .optional()
    .or(z.literal("")),

  promptId: z.string().trim().optional().or(z.literal("")),

  consent: z.literal(true, {
    errorMap: () => ({
      message: "Le consentement est obligatoire pour soumettre un enregistrement.",
    }),
  }),

  // Durée mesurée côté client, en millisecondes.
  durationMs: z.coerce
    .number()
    .int()
    .positive("La durée de l'enregistrement est invalide.")
    .max(60 * 60 * 1000, "Enregistrement trop long (max 60 min)."),
});

export type ContributionMetadata = z.infer<typeof contributionMetadataSchema>;

// Schéma d'une transcription communautaire soumise par un utilisateur.
export const transcriptionSchema = z.object({
  recordingId: z.string().trim().min(1, "Enregistrement manquant."),
  text: z
    .string()
    .trim()
    .min(2, "La transcription est trop courte.")
    .max(5000, "La transcription ne peut pas dépasser 5000 caractères."),
  language: z.string().trim().min(2, "La langue est requise.").max(60),
  // Identifiant anonyme du transcripteur (UUID généré côté client).
  transcriberKey: z
    .string()
    .trim()
    .min(8, "Identifiant transcripteur invalide.")
    .max(100),
});

export type TranscriptionInput = z.infer<typeof transcriptionSchema>;

// Schéma de modération (admin) : changement de statut.
export const transcriptionReviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"], {
    errorMap: () => ({ message: "Statut de modération invalide." }),
  }),
});

// Helper : applatit les erreurs Zod en un objet champ -> message, pratique
// pour l'affichage dans le formulaire.
export function flattenZodErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
