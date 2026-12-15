# Guide de reprise AfricanVoices

**Derniere verification : 2026-11-13**

## 1. Localiser le projet

Chemin actuel :

```text
D:\documents\AwemA\AfrocodeursProjects\AfricanVoices
```

Le chemin historique sur `C:` n'existe plus. Eviter de coder le chemin absolu dans les scripts.

Depot distant :

```text
https://github.com/codescooper/african-voices.git
```

## 2. Architecture utile

```text
src/app/                 pages Next.js et routes API
src/components/          collecte, transcription, moderation et CRM
src/hooks/               MediaRecorder et identite anonyme
src/lib/                 Prisma, stockage, CSV, validation, auth et CRM
prisma/schema.prisma     modele PostgreSQL
prisma/migrations/       quatre migrations versionnees
prisma/seed.ts           prompts + appel du seed CRM
scripts/crm-research.ts  execution manuelle/planifiee de la recherche
uploads/                 stockage audio local de developpement uniquement
```

Flux de collecte :

```text
Navigateur MediaRecorder
  -> POST multipart /api/contributions
  -> validation Zod et MIME
  -> ecriture du fichier
  -> transaction Contributor + Recording dans Neon
```

Flux de transcription :

```text
Recording USABLE
  -> /transcribe
  -> POST /api/transcriptions
  -> PENDING
  -> PATCH /api/transcriptions/[id]
  -> APPROVED ou REJECTED
```

Attention : en l'etat, les nouveaux recordings sont `USABLE` par defaut et la moderation de transcription n'est pas protegee.

## 3. Installer sur une autre machine

Prerequis recommandes :

- Git ;
- Node.js 20 LTS tant que la migration de framework n'est pas terminee ;
- npm ;
- une base PostgreSQL/Neon ;
- un navigateur Chromium pour les scripts e2e historiques.

```powershell
git clone https://github.com/codescooper/african-voices.git
cd african-voices
npm ci
Copy-Item .env.example .env
```

Configurer `.env` localement. Ne jamais committer ni recopier ses valeurs dans une note. Variables attendues :

```text
DATABASE_URL
AUDIO_STORAGE_DIR
MAX_AUDIO_BYTES
ADMIN_PASSWORD
CRM_SESSION_SECRET
CRM_RESEARCH_SECRET
SEARCH_PROVIDER
MISTRAL_API_KEY
MISTRAL_MODEL
SEARCH_API_KEY
```

Initialiser la base :

```powershell
npm run prisma:generate
npm run prisma:deploy
npm run db:seed
```

Resultats attendus : client Prisma genere, quatre migrations appliquees, quatre prompts verifies et seed CRM idempotent execute.

## 4. Lancer localement

```powershell
npm run dev
```

Puis ouvrir `http://localhost:3000`.

Si le port est occupe :

```powershell
npm run dev -- -p 3001
```

Ne pas conclure qu'AfricanVoices fonctionne simplement parce que le port 3000 repond : verifier le titre et la navigation `AfricanVoices`.

## 5. Controles avant toute modification

```powershell
git status --short
npm run lint
npx tsc --noEmit
npx prisma migrate status
npm run build
npm audit --omit=dev
```

Etat observe le 2026-11-13 :

- lint : OK ;
- TypeScript : OK ;
- migrations : quatre migrations, schema a jour ;
- build : OK, 23 pages generees ;
- audit npm : KO, cinq vulnerabilites de production dont une critique.

Un build vert ne rend donc pas la version deployable.

## 6. Tester manuellement sans contaminer la production

Utiliser une base et un stockage de test dedies. Les scripts `e2e-test.mjs` et `e2e-transcribe.mjs` ciblent historiquement `localhost:3000` et peuvent creer/modifier des donnees.

Parcours collecte :

1. Autoriser le micro.
2. Enregistrer quelques secondes.
3. Arreter et reecouter.
4. Remplir les metadonnees et accepter le consentement.
5. Soumettre.
6. Verifier le recording en base et le fichier dans le stockage de test.
7. Verifier la lecture et l'export CSV.

Parcours transcription :

1. Utiliser un recording explicitement valide.
2. Soumettre une transcription.
3. Confirmer le statut `PENDING`.
4. Ressoumettre avec le meme `transcriberKey` et attendre HTTP 409.
5. Moderer depuis une session admin.
6. Confirmer `APPROVED` ou `REJECTED` et `reviewedAt`.

## 7. Diagnostic des erreurs connues

### Le site ne repond pas

- Verifier qu'un serveur Node ecoute le bon port.
- Lire le journal de demarrage.
- Tester l'URL avec `Invoke-WebRequest`.
- Verifier que ce n'est pas une autre application qui occupe le port.

### `/recordings` renvoie HTTP 500

- Verifier `DATABASE_URL` sans afficher sa valeur.
- Executer `npx prisma migrate status`.
- Confirmer que Neon n'est pas suspendu ou inaccessible.

### Prisma affiche `EPERM` sur Windows

Un processus Node verrouille probablement le moteur Prisma. Arreter uniquement le serveur du projet, puis relancer :

```powershell
npm run prisma:generate
```

### L'upload renvoie HTTP 415

Le serveur doit normaliser un MIME tel que `audio/webm;codecs=opus` vers `audio/webm`. Ce correctif existe dans `src/app/api/contributions/route.ts`.

### La transaction expire apres une veille Neon

La route de contribution utilise un `maxWait` de 15 secondes et un `timeout` de 20 secondes pour absorber le reveil a froid. Ne pas reduire ces valeurs sans test reel.

### Le son existe mais la lecture est mauvaise

- Verifier que le fichier existe dans le stockage attendu.
- Verifier le MIME en base.
- Noter que la route actuelle ne gere pas encore HTTP `Range`.

## 8. Ordre de reprise recommande

1. Creer une branche de durcissement.
2. Mettre a niveau Next.js/Zod et resoudre l'audit critique/haut.
3. Proteger moderation, transcriptions en lecture et export.
4. Faire entrer les nouveaux audios en `PENDING`.
5. Migrer les audios vers du stockage objet prive.
6. Ajouter CI et tests isoles.
7. Deployer staging, puis seulement la production.

Le detail et les criteres de sortie sont dans [l'audit predeploiement](./2026-11-13-audit-predeploiement.md).
