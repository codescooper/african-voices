# AfricanVoices

**Derniere MAJ : 2026-11-13**

## Phase

Durcissement preproduction du MVP de collecte vocale, transcription communautaire et CRM ecosysteme.

## Fait

- [x] Collecte audio navigateur, preecoute, metadonnees, consentement et validation Zod client/serveur
- [x] Persistance PostgreSQL Neon via Prisma, quatre migrations appliquees et seed idempotent prompts + CRM
- [x] Lecture audio, liste des contributions et export CSV UTF-8
- [x] Transcription communautaire avec statuts, compteur, anti-doublon et moderation
- [x] CRM ecosysteme protege par cookie signe, CRUD, exports et agent de recherche Mistral/Tavily/Brave
- [x] Depot distant GitHub configure : `codescooper/african-voices`
- [x] Verification du 2026-11-13 : lint, TypeScript, build et `prisma migrate status` reussis
- [x] Transmission durable ajoutee dans `docs/transmission/`

## En cours / A faire

- [ ] Mettre a niveau Next.js et les dependances : audit npm actuel = 1 critique + 4 hautes
- [ ] Proteger `/admin/transcriptions`, le PATCH de moderation, la liste des transcriptions et l'export sensible
- [ ] Faire entrer les nouveaux enregistrements en `PENDING`, puis ajouter la validation audio
- [ ] Migrer `uploads/` vers un stockage objet prive S3 compatible
- [ ] Regenerer les secrets exposes historiquement avant production
- [ ] Ajouter rate limiting partage, en-tetes de securite et politique de consentement/retrait
- [ ] Corriger la navigation mobile et les cibles tactiles
- [ ] Remplacer les scripts e2e manuels par une suite isolee et ajouter une CI qualite
- [ ] Configurer staging, healthcheck, migrations pre-deploiement, sauvegardes et rollback

## Prochaine action

Creer une branche de durcissement et traiter ensemble la mise a niveau des dependances critiques et la fermeture des routes de moderation/export avant tout deploiement public.

## Risques

- Moderation et donnees sensibles encore accessibles publiquement sur certaines routes
- Next.js 14.2.35 et dependances transitives signalees critiques/hautes par `npm audit`
- Audios perdus au redeploiement si le disque local est ephemere
- Consentement insuffisamment precis pour la publication et la reutilisation du dataset
- Scripts e2e susceptibles de modifier la base reelle

## Stack et structure

Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Prisma 5, PostgreSQL Neon, Zod et Playwright. Le code applicatif est dans `src/`, le schema et les migrations dans `prisma/`, la recherche CRM dans `scripts/`, et la documentation de reprise dans `docs/transmission/`.

## Documentation

- `docs/transmission/README.md`
- `docs/transmission/2026-11-13-audit-predeploiement.md`
- `docs/transmission/guide-reprise.md`
