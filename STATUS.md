# AfricanVoices 🎙️

**Dernière MAJ : 2026-06-18**

## 🎯 Phase
MVP fonctionnel (collecte audio + métadonnées + transcription communautaire + modération) — consolidation avant durcissement pré-production.

## ✅ Fait
- [x] Contribution : enregistrement audio navigateur (`MediaRecorder`) + formulaire métadonnées + validation Zod partagée client/serveur
- [x] Upload `multipart/form-data` → fichier sur disque (`uploads/`) + métadonnées en base (transaction, rollback fichier si échec)
- [x] Page `/recordings` (lecture streaming via `/api/audio/[id]`) + export CSV (`/api/export`, UTF-8 BOM)
- [x] Transcription communautaire `/transcribe` (anti-doublon `(recordingId, transcriberKey)`) + modération admin `/admin/transcriptions`
- [x] Prisma : schéma + 2 migrations (`init`, `add_transcriptions`) + seed des prompts
- [x] Vérifié au runtime (dev-server.log) : POST/GET/PATCH OK, 409 anti-doublon OK ; scripts e2e Playwright présents (`e2e-test.mjs`, `e2e-transcribe.mjs`)
- [x] Dépôt Git initialisé + commit initial (`a0941b6`, branche `master`) ; `.env` exclu du suivi, `.gitignore` complété
- [x] **CRM Écosystème** (`/ecosystem-crm`) : 9 modèles Prisma + migration `add_ecosystem_crm`, gate admin (middleware + cookie HMAC signé, `ADMIN_PASSWORD`), 8 entités CRUD via route catch-all `[entity]` + factory générique, UI (tableaux recherche/filtres/tri/pagination/export CSV, dashboard, templates), agent de recherche Mistral (connecteur web_search) configurable via UI Réglages, endpoint sécurisé `research/run` (`CRM_RESEARCH_SECRET`), script `npm run crm:research`, seed CRM idempotent (5 personnes / 6 orgs / 3 ressources / 3 datasets / 15 requêtes). Vérifié : `tsc`, `build`, et tests runtime CRUD/auth/import contre Neon.

## 🚧 En cours / À faire
- [ ] Protéger la page `/admin` et la route `PATCH /api/transcriptions/:id` (aucune auth actuellement)
- [ ] Rotater la clé Neon (`DATABASE_URL`) — elle a circulé en clair sur disque
- [ ] Migrer le stockage audio vers objet (S3 / R2) au lieu du disque local
- [ ] File d'attente de prompts assignés ; export avancé (Parquet/ZIP)
- [ ] Mettre en place des tests automatisés intégrés (au-delà des scripts e2e manuels)

## ⏭️ Prochaine action
Ajouter une authentification admin protégeant `/admin/transcriptions` et la route `PATCH /api/transcriptions/:id` avant toute mise en production.

## ⚠️ Risques
- **Admin non protégé** : modération accessible sans authentification (signalé dans le README).
- **Clé Neon exposée** : `DATABASE_URL` reste en clair dans `.env` (hors git désormais) mais a déjà circulé sur disque → la rotater par sécurité.
- **Pas de tests CI** : seulement des scripts e2e lancés à la main ; erreurs Postgres (Neon cold-start / `57P01`) observées dans les logs.
- **Pas de remote** : dépôt local uniquement, aucune sauvegarde distante (pas de push).

## 🧱 Stack & structure
Next.js 14 (App Router) + TypeScript, PostgreSQL (Neon) via Prisma 5, validation Zod, Tailwind CSS, Playwright (e2e). Audio stocké en local (`uploads/`), servi par route API. `src/app` (pages + API routes), `src/components`, `src/hooks`, `src/lib` (prisma, storage, csv, validation, constants). MVP volontairement sans IA.
