# AfricanVoices sur le kvm4

Production visée : **https://africanvoices.awema.cloud**. Même modèle que Restoflow :
Docker + Traefik (réseau `coolify`, HTTPS Let's Encrypt), déploiement **à la demande**.
Railway et Neon ne sont plus utilisés par la production.

| Conteneur | Rôle |
|---|---|
| `african-voices-web` | Next.js (standalone, non root, système de fichiers en lecture seule). Seul exposé, via Traefik. |
| `african-voices-migrate` | `prisma migrate deploy`, lancé à chaque déploiement avant le site, puis s'arrête. |
| `african-voices-db` | PostgreSQL 17, données dans `/opt/african-voices/data/postgres`. |

Audios collectés : `/opt/african-voices/data/uploads` (disque du serveur, monté dans le conteneur).

## Mettre en production

1. Fusionner sur `master`.
2. Sur le serveur :

   ```bash
   sudo systemctl start african-voices-deploy.service
   journalctl -u african-voices-deploy.service -n 50 --no-pager
   ```

Le script `/usr/local/sbin/african-voices-update` (copie de `deploy/kvm4/african-voices-update`) :
récupère `master` → construit les images → **sauvegarde** → migrations → démarre →
vérifie `/api/health` → sinon revient aux images précédentes.
Reconstruire le même commit : `sudo AV_FORCE=1 /usr/local/sbin/african-voices-update`.

## Tâches planifiées (systemd)

- `african-voices-backup.timer` : chaque nuit 02:30 UTC — dump de la base (14 conservés) et
  copie des audios en ajout seul, dans `/opt/african-voices/backups`. **Même disque** : copie hors
  serveur (ex. Backblaze B2, comme BARAFOR) encore à ajouter.

La recherche automatique du CRM (ancien `african-voices-research.timer`, 06:00 UTC) est retirée :
le CRM est alimenté à la main. Sur un serveur où ce minuteur a été installé, l'arrêter une fois :

```bash
sudo systemctl disable --now african-voices-research.timer
sudo rm /etc/systemd/system/african-voices-research.service /etc/systemd/system/african-voices-research.timer
sudo systemctl daemon-reload
```

Puis retirer `SEARCH_API_KEY` de `/opt/african-voices/production.env` et y mettre `SEARCH_PROVIDER=manual`.

## Fichiers privés (hors dépôt, root, `chmod 600`)

- `/opt/african-voices/db.env` : voir `db.env.example`.
- `/opt/african-voices/production.env` : voir `production.env.example` (`DATABASE_URL` vers l'hôte `db`).
- `/opt/african-voices/deploy.env` : images en service (écrit par le script).

## Installation initiale

```bash
sudo mkdir -p /opt/african-voices/{data/postgres,data/uploads,backups} && sudo chmod 700 /opt/african-voices
sudo chown 1000:1000 /opt/african-voices/data/uploads
sudo git clone https://github.com/codescooper/african-voices.git /opt/african-voices/repository
# écrire db.env et production.env (secrets : openssl rand -hex 32), chmod 600
cd /opt/african-voices/repository/deploy/kvm4
sudo install -m 750 african-voices-update african-voices-backup /usr/local/sbin/
sudo install -m 644 african-voices-*.service african-voices-*.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start african-voices-deploy.service
# prompts de lecture + seed CRM (idempotents) :
sudo docker run --rm --network african-voices-internal --env-file /opt/african-voices/production.env \
  "$(sudo grep AV_MIGRATE_IMAGE /opt/african-voices/deploy.env | cut -d= -f2)" npx tsx prisma/seed.ts
sudo systemctl enable --now african-voices-backup.timer
```

DNS : enregistrement `A africanvoices.awema.cloud → 187.124.167.106`.
Si le dépôt devient privé : ajouter une clé de déploiement en lecture seule pour le clone du serveur.

## Restaurer

```bash
gunzip -c /opt/african-voices/backups/db/<fichier>.sql.gz | \
  sudo docker exec -i african-voices-db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
sudo rsync -a /opt/african-voices/backups/audio/ /opt/african-voices/data/uploads/
```
