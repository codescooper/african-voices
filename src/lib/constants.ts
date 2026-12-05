// Référentiels partagés (client + serveur) pour les listes déroulantes et la validation.
// Garder ces valeurs synchronisées avec les enums Prisma (Gender, AgeRange).

export const AGE_RANGES = [
  { value: "UNDER_18", label: "Moins de 18 ans" },
  { value: "AGE_18_25", label: "18 – 25 ans" },
  { value: "AGE_26_40", label: "26 – 40 ans" },
  { value: "AGE_41_60", label: "41 – 60 ans" },
  { value: "OVER_60", label: "Plus de 60 ans" },
] as const;

export const GENDERS = [
  { value: "FEMALE", label: "Femme" },
  { value: "MALE", label: "Homme" },
  { value: "OTHER", label: "Autre" },
  { value: "UNDISCLOSED", label: "Préfère ne pas répondre" },
] as const;

// Quelques pays africains (code ISO alpha-2). Étendre selon les besoins.
export const COUNTRIES = [
  { value: "BJ", label: "Bénin" },
  { value: "BF", label: "Burkina Faso" },
  { value: "CM", label: "Cameroun" },
  { value: "CD", label: "RD Congo" },
  { value: "CI", label: "Côte d'Ivoire" },
  { value: "GN", label: "Guinée" },
  { value: "ML", label: "Mali" },
  { value: "NE", label: "Niger" },
  { value: "NG", label: "Nigéria" },
  { value: "SN", label: "Sénégal" },
  { value: "TG", label: "Togo" },
] as const;

// Quelques langues africaines fréquentes. Champ libre également autorisé côté formulaire.
export const LANGUAGES = [
  "Wolof",
  "Bambara",
  "Dioula",
  "Fon",
  "Yoruba",
  "Ewe",
  "Lingala",
  "Swahili",
  "Haoussa",
  "Peul (Fulfulde)",
  "Mooré",
  "Français",
] as const;

export const AGE_RANGE_VALUES = AGE_RANGES.map((a) => a.value);

// Tranches proposées dans le formulaire : contribution réservée aux 18 ans et plus.
export const CONTRIBUTOR_AGE_RANGES = AGE_RANGES.filter((a) => a.value !== "UNDER_18");
export const GENDER_VALUES = GENDERS.map((g) => g.value);
export const COUNTRY_VALUES = COUNTRIES.map((c) => c.value);

// Types MIME audio acceptés à l'upload.
export const ACCEPTED_AUDIO_MIME = [
  "audio/webm",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp4",
] as const;

export const DEFAULT_MAX_AUDIO_BYTES = 20 * 1024 * 1024; // 20 Mo

// Libellés des statuts de transcription (modération).
export const TRANSCRIPTION_STATUS: Record<
  "PENDING" | "APPROVED" | "REJECTED",
  { label: string; classes: string }
> = {
  PENDING: { label: "En attente", classes: "bg-amber-500/15 text-amber-300" },
  APPROVED: { label: "Approuvée", classes: "bg-emerald-500/15 text-emerald-300" },
  REJECTED: { label: "Rejetée", classes: "bg-rose-500/15 text-rose-300" },
};

// Clé localStorage de l'identifiant anonyme du transcripteur.
export const TRANSCRIBER_KEY_STORAGE = "av_transcriber_key";
