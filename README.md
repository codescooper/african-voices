# AfricanVoices 🎙️

MVP d'une plateforme de **collecte de données vocales africaines** : enregistrement audio dans le navigateur + métadonnées du contributeur, stockés proprement pour constituer un jeu de données.

> Ce MVP **n'intègre aucune IA**. Il se concentre uniquement sur la collecte propre de l'audio et des métadonnées (transcription, traitement automatique, etc. viendront plus tard).

## Stack technique

| Domaine            | Choix                                            |
| ------------------ | ------------------------------------------------ |
| Framework          | Next.js 16 (App Router) + React 19 + TypeScript  |
| Base de données    | PostgreSQL                                        |
| ORM                | Prisma                                            |
| Validation         | Zod (partagée client **et** serveur)             |
| Style              | Tailwind CSS                                      |
| Enregistrement     | API navigateur `MediaRecorder`                   |
| Stockage audio     | Système de fichiers local (`uploads/`)           |

## Fonctionnalités

- 🎤 Enregistrement audio dans le navigateur (démarrer / arrêter / réécouter / réenregistrer)
- 📝 Formulaire de métadonnées (pseudonyme, âge, genre, pays, région, langues, transcription, consentement)
- ✅ Validation côté client **et** serveur via le même schéma Zod
- 💾 Upload `multipart/form-data` → fichier écrit sur disque + métadonnées en base
- 📋 Page listant les contributions, avec lecture audio en streaming
- 📤 **Export CSV** du jeu de données (métadonnées + URL audio), encodé UTF-8 (BOM) pour Excel
- ✍️ **Transcription communautaire** : écouter un audio exploitable, transcrire dans la langue d'origine, soumettre (statut `pending`)
- 🔢 Compteur de transcriptions par enregistrement
- 🚫 Anti-doublon : une même personne (clé anonyme) ne peut transcrire deux fois le même audio (contrainte d'unicité en base)
- 🧑‍⚖️ Page admin de modération : approuver / rejeter les transcriptions
- 🛡️ Gestion d'erreurs (type/taille de fichier, micro refusé, rollback fichier si la BDD échoue)

## Structure du projet

```
african-voices/
├── prisma/
│   ├── schema.prisma         # Contributor, Recording, Prompt, Transcription + enums
│   └── seed.ts               # Phrases d'amorce
├── uploads/                  # Fichiers audio collectés (non versionnés)
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                          # Formulaire de contribution
│   │   ├── transcribe/page.tsx               # Transcription communautaire
│   │   ├── recordings/page.tsx               # Liste des enregistrements
│   │   ├── admin/transcriptions/page.tsx     # Modération des transcriptions
│   │   └── api/
│   │       ├── contributions/route.ts        # POST (créer) + GET (lister)
│   │       ├── audio/[id]/route.ts           # GET streaming d'un audio
│   │       ├── export/route.ts               # GET export CSV
│   │       └── transcriptions/
│   │           ├── route.ts                  # POST (créer) + GET (lister)
│   │           └── [id]/route.ts             # PATCH (approuver/rejeter)
│   ├── components/
│   │   ├── MicButton.tsx · VoiceBars.tsx
│   │   ├── MetadataFields.tsx · ContributionForm.tsx
│   │   ├── RecordingsList.tsx
│   │   ├── TranscribeCard.tsx                # Saisie + envoi d'une transcription
│   │   └── TranscriptionModerationRow.tsx    # Boutons approuver/rejeter (admin)
│   ├── hooks/
│   │   ├── useAudioRecorder.ts               # Logique MediaRecorder + niveau audio
│   │   └── useTranscriberKey.ts              # Identité anonyme du transcripteur
│   └── lib/
│       ├── prisma.ts · validation.ts · constants.ts
│       ├── storage.ts                        # Lecture/écriture des fichiers audio
│       └── csv.ts                            # Sérialisation CSV
└── .env.example
```

## Mise en route

### 1. Prérequis

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14 en local (ou une URL distante)

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer PostgreSQL

Créez une base de données, par exemple via `psql` :

```bash
psql -U postgres -c "CREATE DATABASE african_voices;"
```

> Sous Windows, ouvrez « SQL Shell (psql) » depuis le menu Démarrer, ou utilisez pgAdmin pour créer la base `african_voices`.

### 4. Variables d'environnement

Copiez le modèle et adaptez `DATABASE_URL` à vos identifiants :

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://postgres:VOTRE_MDP@localhost:5432/african_voices?schema=public"
AUDIO_STORAGE_DIR="uploads"
MAX_AUDIO_BYTES="20971520"
```

### 5. Initialiser Prisma

```bash
# Génère le client Prisma
npm run prisma:generate

# Crée les tables (migration initiale)
npm run prisma:migrate -- --name init

# (Optionnel) insère quelques phrases d'amorce
npm run db:seed
```

### 6. Démarrer le projet

```bash
npm run dev
```

Ouvrez **http://localhost:3000**.

## Tester l'enregistrement audio

1. Allez sur **http://localhost:3000** (page « Contribuer »).
2. Cliquez sur **« Démarrer l'enregistrement »** → autorisez l'accès au micro.
3. Parlez quelques secondes, puis **« Arrêter »**.
4. Réécoutez l'extrait dans le lecteur de prévisualisation.
5. Remplissez les métadonnées et cochez le **consentement** (obligatoire, 18 ans et plus — texte sur `/consentement`).
6. Cliquez sur **« Soumettre la contribution »**.
7. Un message de confirmation avec une référence s'affiche.
8. Allez sur **/recordings** : votre enregistrement apparaît et est rejouable.

> ⚠️ `MediaRecorder` nécessite un **contexte sécurisé** : `localhost` fonctionne ; en production, servez le site en **HTTPS**, sinon le micro est bloqué par le navigateur.

### Vérifier en base

```bash
npm run prisma:studio
```

Ouvre Prisma Studio (http://localhost:5555) : inspectez les tables `Contributor` et `Recording`. Les fichiers audio se trouvent dans `uploads/`.

## Exporter le jeu de données (CSV)

- Depuis la page **/recordings**, cliquez sur **« ⬇ Exporter en CSV »**.
- Ou directement : `GET http://localhost:3000/api/export` → télécharge `african-voices-export-AAAA-MM-JJ.csv`.

Une ligne par enregistrement : identifiants, langue, transcription, **URL de l'audio** (`/api/audio/<id>`), métadonnées techniques (type MIME, taille, durée), profil du contributeur (pseudonyme, âge, genre, pays, région, langue maternelle, consentement) et prompt éventuel. Encodage UTF-8 avec BOM pour un affichage correct des accents dans Excel.

Deux exports (équipe uniquement) : `/api/export` (interne, avec pseudonymes) et `/api/export?public=1` (version publiable : enregistrements validés et consentis d'adultes, sans pseudonyme). Licence du dataset (CC BY 4.0), consentement, règle des 18 ans et demandes de retrait : voir [docs/DATASET.md](docs/DATASET.md) et la page publique `/consentement`.

## Transcription communautaire

Permet à n'importe quel utilisateur de transcrire des enregistrements **exploitables** (`Recording.status = USABLE`, valeur par défaut).

- **Page `/transcribe`** : liste les audios exploitables (les moins transcrits d'abord), avec lecteur, **compteur de transcriptions** et zone de saisie. L'utilisateur écrit ce qu'il entend dans la langue d'origine, puis soumet.
- **Statut** : chaque transcription est créée en `pending`, puis passe à `approved` ou `rejected` après modération.
- **Anti-doublon** : un identifiant anonyme (`transcriberKey`, UUID stocké en `localStorage`) est envoyé à chaque soumission. Une **contrainte d'unicité** `(recordingId, transcriberKey)` en base empêche une même personne de transcrire deux fois le même audio (réponse HTTP `409`).
- **Page admin `/admin/transcriptions`** : visualiser les transcriptions (audio + texte + statut) et **approuver / rejeter**.

### API

| Méthode & route | Rôle |
| --- | --- |
| `POST /api/transcriptions` | Soumettre une transcription `{ recordingId, text, language, transcriberKey }` → `201` / `409` si doublon |
| `GET /api/transcriptions?status=PENDING` | Lister les transcriptions (modération) |
| `PATCH /api/transcriptions/:id` | Modérer `{ status: "APPROVED" \| "REJECTED" }` |

> 🔒 **Sécurité** : la modération (`/admin/*`), la liste des enregistrements (`/recordings`), l'export CSV (`/api/export`) et les API de lecture/modération (`GET /api/transcriptions`, `PATCH /api/transcriptions/:id`, `GET /api/contributions`) exigent la même session admin que le CRM (`ADMIN_PASSWORD`). Restent publics : contribuer (`/`), transcrire (`/transcribe`) et la lecture audio utilisée pour transcrire. Les envois publics sont limités par IP (`CONTRIBUTION_RATE_LIMIT`, `TRANSCRIPTION_RATE_LIMIT`) et le contenu audio est vérifié (signature du fichier).
>
> Vérification rapide : `npm run test:security` (serveur lancé ; `E2E_BASE` pour une autre URL).

## Scripts npm

| Script                   | Rôle                                        |
| ------------------------ | ------------------------------------------- |
| `npm run dev`            | Serveur de développement                    |
| `npm run build`          | Build de production                         |
| `npm run start`          | Démarre le build de production              |
| `npm run lint`           | ESLint                                      |
| `npm run prisma:generate`| Génère le client Prisma                     |
| `npm run prisma:migrate` | Crée/applique une migration en dev          |
| `npm run prisma:studio`  | Interface d'inspection de la base           |
| `npm run db:migrate`     | Crée/applique une migration en dev          |
| `npm run db:seed`        | Insère les phrases d'amorce **et** les données CRM |
| `npm run crm:research`   | Lance l'agent de recherche écosystème       |

## CRM Écosystème

Module interne (route `/ecosystem-crm`, lien « CRM » dans la barre de navigation) pour documenter et suivre tout l'écosystème scientifique, technique et institutionnel autour du projet — focus initial **dioula / jula de Côte d'Ivoire** : chercheurs, organisations, ressources linguistiques, datasets, historique de contact, tâches de suivi, et une file de découvertes à valider manuellement. Le CRM est alimenté **à la main** : aucune recherche web n'est planifiée.

### Activer le CRM

1. Définir un mot de passe dans `.env` :
   ```env
   ADMIN_PASSWORD=un-mot-de-passe-fort
   ```
   Sans cette variable, l'accès au CRM est impossible (le gate refuse la connexion).
2. Appliquer la migration et insérer les données initiales :
   ```bash
   npm run db:migrate   # crée les tables du CRM
   npm run db:seed      # 5 personnes, 6 organisations, 3 ressources, 3 datasets, 15 requêtes
   ```
3. Démarrer (`npm run dev`), ouvrir `/ecosystem-crm`, se connecter avec `ADMIN_PASSWORD`.

> **Sécurité** : le proxy Next.js (`src/proxy.ts`, ex-middleware) protège les pages `/ecosystem-crm/*`, `/admin/*` et `/recordings` via un cookie de session signé (HMAC + expiration, 12 h). Chaque route API ré-vérifie l'autorisation (`requireAdmin`). C'est un verrou par mot de passe partagé pour un outil interne, pas une auth multi-utilisateurs.

### Pages

| Page                          | Contenu                                                            |
| ----------------------------- | ----------------------------------------------------------------- |
| `/ecosystem-crm`              | Tableau de bord (totaux, contacts prioritaires, tâches en retard, relances de la semaine, découvertes à valider) |
| `/ecosystem-crm/people`       | Personnes ressources (chercheurs, linguistes…)                    |
| `/ecosystem-crm/organizations`| Organisations (universités, labos, ONG, communautés, médias)      |
| `/ecosystem-crm/resources`    | Ressources linguistiques (guides, dictionnaires, articles…)       |
| `/ecosystem-crm/datasets`     | Datasets / corpus                                                 |
| `/ecosystem-crm/outreach`     | Historique de contact & relances                                  |
| `/ecosystem-crm/tasks`        | Tâches de suivi                                                   |
| `/ecosystem-crm/research`     | Requêtes de recherche + bouton « Lancer la recherche »            |
| `/ecosystem-crm/findings`     | Découvertes web à valider / importer                              |
| `/ecosystem-crm/templates`    | Messages de contact prêts à l'emploi (chercheur FR, Masakhane EN) |
| `/ecosystem-crm/settings`     | Configuration de la clé API de recherche                          |

Chaque table offre : recherche, filtres, tri, pagination, création / modification / suppression, et **export CSV** (UTF-8 + BOM, ouvre proprement dans Excel).

### Configurer la recherche web

L'agent `EcosystemResearchAgent` utilise par défaut **Mistral** (connecteur `web_search` intégré). Deux façons de fournir la clé :

- **Via l'interface** (recommandé) : `/ecosystem-crm/settings` → choisir le fournisseur, coller la clé API, cliquer **« Tester la connexion »** puis **Enregistrer**. La clé est stockée côté serveur et **jamais réaffichée** (masquée `••••XXXX`). La valeur de la base prime sur l'environnement.
- **Via `.env`** :
  ```env
  SEARCH_PROVIDER=mistral            # ou brave | manual
  MISTRAL_API_KEY=sk-...             # si provider = mistral
  MISTRAL_MODEL=mistral-medium-latest # optionnel
  SEARCH_API_KEY=...                 # si provider = brave
  ```

Fournisseurs **implémentés** : `mistral` (web_search intégré, **facturé** ~0,03 $/appel), `brave` (tarif et quota à vérifier chez Brave). Prévus mais non branchés : `serpapi`, `bing`. `manual` = aucune recherche automatique. Sans clé, le mode manuel est appliqué : aucune requête, aucun faux résultat. Le fournisseur Tavily a été retiré : un ancien réglage `tavily` est traité comme `manual`.

> 💡 **Coût** : le connecteur web_search de Mistral est payant ; vérifier le tarif en vigueur de chaque fournisseur avant de lancer une recherche.

### Lancer une recherche

- **Depuis l'UI** : onglet **Recherche** → bouton « Lancer la recherche » (utilise la session admin).
- **En ligne de commande** :
  ```bash
  npm run crm:research
  ```
  Charge les requêtes actives, interroge le web, dédoublonne par URL, score la pertinence, enregistre les découvertes au statut **NEW**, et affiche un rapport.
- **Via l'endpoint sécurisé** (appel externe) :
  ```bash
  curl -X POST https://VOTRE_DOMAINE/api/admin/ecosystem-crm/research/run \
       -H "Authorization: Bearer $CRM_RESEARCH_SECRET"
  ```
  Le secret `CRM_RESEARCH_SECRET` se définit dans `.env`. Cet endpoint accepte aussi la session admin (bouton UI).

### Pas de recherche planifiée

Aucune tâche planifiée ne lance la recherche : le minuteur du serveur (`african-voices-research.timer`) a été retiré et le workflow GitHub Actions `.github/workflows/crm-research.yml` est désactivé. Une recherche ne part que sur demande (bouton de l'onglet **Recherche** ou `npm run crm:research`), avec un fournisseur et une clé configurés.

### Valider et importer les découvertes

Rien n'est validé automatiquement. Dans **Découvertes** :

1. Examiner chaque résultat (titre, extrait, source, type détecté, score) — un avertissement « non vérifiée » est affiché.
2. **Marquer revu**, **Rejeter**, ou **Importer comme** personne / organisation / ressource / dataset.
3. L'import ouvre un formulaire **prérempli** (l'URL et la source sont conservées dans `sourceUrl` / `sourceNotes`). Les e-mails ne sont jamais marqués « vérifiés » automatiquement.
4. À la création, la découverte passe au statut **IMPORTED** (ré-import bloqué pour éviter les doublons).

## Notes de conception

- **Validation unique** : `src/lib/validation.ts` est importé côté client (formulaire) et côté serveur (route API). Une seule source de vérité, pas de divergence.
- **Sécurité fichiers** : les audios sont stockés hors de `/public` et servis via une route API, qui neutralise le _path traversal_ (`path.basename`).
- **Cohérence** : la création contributeur + enregistrement se fait dans une **transaction**. En cas d'échec base après écriture disque, le fichier est supprimé (rollback best-effort).
- **Compatibilité Neon (serverless)** : la transaction utilise des délais élargis (`maxWait`/`timeout`) car le compute Neon se met en veille après inactivité et son réveil à froid prend quelques secondes.

## Étapes suivantes (hors MVP)

- Authentification / espace administrateur
- Stockage objet (S3 / R2) au lieu du disque local
- File d'attente de prompts assignés
- Export avancé (Parquet + manifeste, archive ZIP des fichiers audio)
- _Plus tard seulement_ : transcription automatique, contrôle qualité par IA
