"use client";

import { useEffect, useState } from "react";
import { TRANSCRIBER_KEY_STORAGE } from "@/lib/constants";

// Génère/persiste un identifiant anonyme et stable pour le transcripteur,
// stocké dans le localStorage. Sert à empêcher une même personne de transcrire
// deux fois le même audio (garde-fou côté UX ; l'unicité est imposée en base).
export function useTranscriberKey(): string | null {
  const [key, setKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      let existing = localStorage.getItem(TRANSCRIBER_KEY_STORAGE);
      if (!existing) {
        existing =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `tk_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        localStorage.setItem(TRANSCRIBER_KEY_STORAGE, existing);
      }
      setKey(existing);
    } catch {
      // localStorage indisponible (navigation privée stricte) : on génère une
      // clé éphémère pour la session.
      setKey(`tk_${Date.now()}_${Math.random().toString(36).slice(2)}`);
    }
  }, []);

  return key;
}
