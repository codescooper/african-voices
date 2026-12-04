# AfricanVoices — image de production (kvm4).
# Deux cibles :
#   - runner  : serveur Next.js « standalone », utilisateur non root ;
#   - migrate : outils Prisma (migrations, seeds), lancé à chaque déploiement.

FROM node:20-bookworm-slim AS base
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
COPY prisma ./prisma
# postinstall = prisma generate (le schéma est déjà copié).
RUN npm ci

FROM deps AS migrate
COPY . .
RUN npm run build
CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    AUDIO_STORAGE_DIR=/app/uploads
COPY --from=migrate --chown=node:node /app/.next/standalone ./
COPY --from=migrate --chown=node:node /app/.next/static ./.next/static
# Moteur Prisma : copié explicitement (le traçage Next l'oublie parfois).
COPY --from=migrate --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma
RUN mkdir -p /app/uploads /app/.next/cache && chown node:node /app/uploads /app/.next/cache
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
