/**
 * Script CLI de l'agent de recherche écosystème.
 *   npm run crm:research
 *
 * Charge les ResearchQuery actives, lance la recherche web (via le fournisseur
 * configuré dans Réglages, repli sur l'environnement), dédoublonne par URL,
 * calcule un score de pertinence, enregistre les découvertes au statut NEW, et
 * affiche un rapport. AUCUNE donnée n'est validée automatiquement.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// tsx ne charge pas .env automatiquement : on le fait nous-mêmes (sans
// dépendance) AVANT d'importer Prisma, qui lit DATABASE_URL à l'instanciation.
function loadEnv() {
  const path = resolve(process.cwd(), ".env");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let val = m[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[m[1]] === undefined) process.env[m[1]] = val;
  }
}

async function main() {
  loadEnv();

  if (!process.env.DATABASE_URL) {
    console.error("✗ DATABASE_URL manquant (.env). Abandon.");
    process.exit(1);
  }

  // Import dynamique APRÈS loadEnv pour que Prisma voie DATABASE_URL.
  const { runResearch } = await import("../src/lib/crm/research/agent");

  console.log("🔎 Agent de recherche écosystème — démarrage…\n");
  const report = await runResearch();

  if (report.skipped) {
    console.log(`⏭️  ${report.message}`);
    process.exit(0);
  }

  for (const q of report.perQuery) {
    if (q.error) {
      console.log(`  ✗ "${q.query}" → ${q.error}`);
    } else {
      console.log(
        `  ✓ "${q.query}" → ${q.found ?? 0} trouvée(s), ${q.created ?? 0} nouvelle(s)`,
      );
    }
  }

  console.log(
    `\n📊 Bilan : ${report.created} découverte(s) créée(s) · ${report.ok} requête(s) OK · ${report.failed} échec(s).`,
  );
  console.log(
    "→ À valider dans /ecosystem-crm/findings (statut NEW). Aucune donnée n'est validée automatiquement.",
  );

  process.exit(report.failed > 0 && report.ok === 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Erreur fatale :", err);
  process.exit(1);
});
