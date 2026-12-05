// Consentement et licence du jeu de données.
// Changer CONSENT_VERSION à chaque modification du texte de /consentement :
// chaque contributeur garde la version qu'il a acceptée.
export const CONSENT_VERSION = "2026-12-05";

export const DATASET_LICENSE = {
  id: "CC-BY-4.0",
  name: "Creative Commons Attribution 4.0 International (CC BY 4.0)",
  url: "https://creativecommons.org/licenses/by/4.0/deed.fr",
  attribution: "Contributeurs et contributrices AfricanVoices",
} as const;

// Âge minimum pour contribuer (pas de parcours d'autorisation parentale).
export const MIN_AGE = 18;
