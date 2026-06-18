# AfricanVoices 🎙️

**Dernière MAJ : 2026-06-18**
> Statut initial généré automatiquement par audit — à relire et corriger.

## 🎯 Phase
MVP fonctionnel (collecte audio + métadonnées + transcription communautaire + modération) — consolidation avant durcissement pré-production.

## ✅ Fait
- [x] Contribution : enregistrement audio navigateur (`MediaRecorder`) + formulaire métadonnées + validation Zod partagée client/serveur
- [x] Upload `multipart/form-data` → fichier sur disque (`uploads/`) + métadonnées en base (transaction, rollback fichier si échec)
- [x] Page `/recordings` (lecture streaming via `/api/audio/[id]`) + export CSV (`/api/export`, UTF-8 BOM)
- [x] Transcription communautaire `/transcribe` (anti-doublon `(recordingId, transcriberKey)`) + modération admin `/admin/transcriptions`
- [x] Prisma : schéma + 2 migrations (`init`, `add_transcriptions`) + seed des prompts
- [x] Vérifié au runtime (dev-server.log) : POST/GET/PATCH OK, 409 anti-doublon OK ; scripts e2e Playwright présents (`e2e-test.mjs`, `e2e-transcribe.mjs`)

## 🚧 En cours / À faire
- [ ] Protéger la page `/admin` et la route `PATCH /api/transcriptions/:id` (aucune auth actuellement)
- [ ] Initialiser un dépôt Git (aucun `.git` détecté)
- [ ] Migrer le stockage audio vers objet (S3 / R2) au lieu du disque local
- [ ] File d'attente de prompts assignés ; export avancé (Parquet/ZIP)
- [ ] Mettre en place des tests automatisés intégrés (au-delà des scripts e2e manuels)

## ⏭️ Prochaine action
Ajouter une authentification admin protégeant `/admin/transcriptions` et la route `PATCH /api/transcriptions/:id` avant toute mise en production.

## ⚠️ Risques
- **Secret en clair** : `DATABASE_URL` (Neon, identifiants réels) committé dans `.env` à la racine — à révoquer/rotater et sortir du suivi.
- **Admin non protégé** : modération accessible sans authentification (signalé dans le README).
- **Pas de versionnement** : aucun dépôt Git → pas d'historique ni de sauvegarde des changements.
- **Pas de tests CI** : seulement des scripts e2e lancés à la main ; erreurs Postgres (Neon cold-start / `57P01`) observées dans les logs.

## 🧱 Stack & structure
Next.js 14 (App Router) + TypeScript, PostgreSQL (Neon) via Prisma 5, validation Zod, Tailwind CSS, Playwright (e2e). Audio stocké en local (`uploads/`), servi par route API. `src/app` (pages + API routes), `src/components`, `src/hooks`, `src/lib` (prisma, storage, csv, validation, constants). MVP volontairement sans IA.
