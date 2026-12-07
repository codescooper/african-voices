# AfricanVoices

**Dernière mise à jour : 7 décembre 2026** (passation avant changement de PC)

## Objectif

Collecter des voix en langues africaines pour constituer un jeu de données ouvert :
enregistrement dans le navigateur avec métadonnées (langue, variante, tranche d'âge),
transcription communautaire, modération par l'équipe et export du dataset. Un CRM
« Écosystème » (réservé à l'équipe) suit les partenaires, organisations et datasets du domaine.

## État réel au 7 décembre 2026

- **Production** : https://africanvoices.awema.cloud, sur le serveur KVM4 (Docker + Traefik,
  PostgreSQL 17 local, HTTPS Let's Encrypt). Elle tourne sur `master` = `755f66c`.
- **Code** : `master` à jour sur GitHub, aucune modification locale non poussée. Les PR #1 à #4
  sont fusionnées :
  - #1 sécurité : modération, enregistrements et export protégés, collecte durcie ;
  - #2 déploiement KVM4 (Docker, Traefik, sauvegarde nocturne, déploiement à la demande) ;
  - #3 consentement : page `/consentement`, licence CC BY 4.0, 18 ans minimum, export
    « publiable » sans pseudonyme ;
  - #4 Next.js 16.5 et React 19 (faille critique de Next 14 corrigée).
- **Tests** : 15 tests de sécurité (`npm run test:security`) passent contre la prod au 05/12.
- **Railway et Neon** ne servent plus à la production. Le workflow GitHub « CRM — recherche
  quotidienne » (qui écrivait dans Neon) est **désactivé** depuis le 06/12 (réversible, rien supprimé).
- **Recherche automatique du CRM** sur KVM4 : prête mais éteinte, faute de clé de recherche valide.
  Le CRM fonctionne en mode manuel.
- **Sauvegardes** : dump de la base et copie des audios chaque nuit, mais **sur le même serveur**.

## Lancer le projet sur un nouveau PC

Prérequis : Node.js 20 ou plus récent, npm, PostgreSQL 15+ (local ou Docker), Git.

```bash
git clone https://github.com/codescooper/african-voices.git
cd african-voices
npm install                 # lance aussi prisma generate
cp .env.example .env        # puis remplir les valeurs (voir ci-dessous)
npx prisma migrate dev      # crée les tables
npm run db:seed             # phrases d'amorce + CRM de départ (facultatif)
npm run dev                 # http://localhost:3000
```

Variables d'environnement (noms seulement, détails dans `.env.example`) :
`DATABASE_URL`, `AUDIO_STORAGE_DIR`, `MAX_AUDIO_BYTES`, `CONTRIBUTION_RATE_LIMIT`,
`TRANSCRIPTION_RATE_LIMIT`, `ADMIN_PASSWORD`, `CRM_SESSION_SECRET`, `CRM_RESEARCH_SECRET`,
`SEARCH_PROVIDER`, `SEARCH_API_KEY`, `MISTRAL_API_KEY`, `MISTRAL_MODEL`, `CONTACT_EMAIL`.

Vérifications : `npm run lint`, `npm run build`, `npm run test:security`, `npm run test:e2e`
(les tests e2e demandent le serveur lancé et Playwright installé).

Le `.env` local de l'ancien PC n'est pas dans Git : en recréer un avec une base locale neuve.

## Production et déploiement

Tout est décrit dans `deploy/kvm4/README.md`. En bref :
1. fusionner sur `master` ;
2. sur le serveur : `sudo systemctl start african-voices-deploy.service` (pas de déploiement
   automatique au push) ; le script sauvegarde la base, applique les migrations, vérifie
   `/api/health` et revient en arrière en cas d'échec.

Secrets de production : uniquement sur le serveur (`/opt/african-voices/*.env`), jamais dans Git.

## Prochaines étapes proposées

1. Sauvegarde hors serveur (par exemple Backblaze B2 chiffré, comme BARAFOR).
2. Mode « Lire » de la collecte guidée : profil gardé sur le téléphone, une phrase à lire,
   réécoute, « Garder / Refaire ». Puis mode « Écouter » (validation croisée par 2 personnes).
3. Mise à jour de `zod` en v4 (dernier point de `npm audit`, demande une réécriture partielle).
4. Reprendre les 6 avertissements de style React (non bloquants).

## Décisions en attente de l'utilisateur

- **Ancienne base Neon** : exporter les découvertes CRM si utiles, puis supprimer le projet Neon
  (recommandé), ou la garder.
- **Anciens identifiants** : révoquer ou changer ceux qui ont circulé (base Neon, clé de recherche),
  puis supprimer les secrets GitHub et le workflow désactivé ; ensuite le dépôt peut passer en privé
  (il faudra alors une clé de déploiement en lecture seule sur le serveur).
- **Recherche automatique du CRM** : la garder (nouvelle clé Tavily, Mistral ou Brave) ou l'abandonner.
- **Sauvegarde hors serveur** : feu vert et choix du stockage.
- **Mode Lire** : feu vert pour le développement.
- **zod v4** : feu vert pour une PR dédiée.
- **CONTACT_EMAIL** : l'adresse de retrait est réglée sur le serveur ; à confirmer ou changer.
- Relecture juridique du texte de consentement (conseillée : la voix est une donnée personnelle).
