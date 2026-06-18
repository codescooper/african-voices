import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Quelques phrases d'amorce (prompts) à proposer aux contributeurs.
const PROMPTS = [
  { text: "Bonjour, comment allez-vous aujourd'hui ?", language: "Français" },
  { text: "Je m'appelle… et je viens de…", language: "Français" },
  { text: "Comptez de un à dix dans votre langue.", language: "Français" },
  { text: "Décrivez le temps qu'il fait ce matin.", language: "Français" },
];

async function main() {
  for (const p of PROMPTS) {
    // Évite les doublons si le seed est relancé.
    const existing = await prisma.prompt.findFirst({ where: { text: p.text } });
    if (!existing) {
      await prisma.prompt.create({ data: p });
    }
  }
  console.log(`Seed terminé : ${PROMPTS.length} prompts vérifiés.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
