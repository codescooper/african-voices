// Une découverte brute renvoyée par un fournisseur de recherche, avant scoring
// et détection de type.
export interface RawFinding {
  title: string;
  url: string;
  snippet?: string | null;
  sourceName?: string | null;
}

export interface RunReport {
  ok: number; // requêtes traitées avec succès
  failed: number; // requêtes en échec
  created: number; // découvertes créées (hors doublons)
  skipped: boolean; // exécution sautée (mode manuel / pas de clé)
  message?: string;
  perQuery: {
    query: string;
    found?: number;
    created?: number;
    error?: string;
  }[];
}
