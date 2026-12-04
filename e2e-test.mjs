import { chromium } from "playwright";
import { mkdir } from "fs/promises";

// Usage : ADMIN_PASSWORD=... [E2E_BASE=http://localhost:3000] node <script>
const BASE = process.env.E2E_BASE || "http://localhost:3000";
const SHOTS = "e2e-shots";
const log = (...a) => console.log("•", ...a);

// Les pages équipe (enregistrements, modération, export) exigent une session.
async function loginAdmin(context) {
  const res = await context.request.post(`${BASE}/api/admin/login`, {
    data: { password: process.env.ADMIN_PASSWORD || "" },
  });
  if (!res.ok()) throw new Error(`Connexion admin refusée (${res.status()}) — ADMIN_PASSWORD défini ?`);
}

await mkdir(SHOTS, { recursive: true });

const browser = await chromium.launch({
  args: [
    "--use-fake-device-for-media-stream", // micro synthétique (bip)
    "--use-fake-ui-for-media-stream", // auto-accepte la permission
    "--autoplay-policy=no-user-gesture-required",
  ],
});
const context = await browser.newContext({ permissions: ["microphone"] });
const page = await context.newPage();
page.on("console", (m) => {
  if (m.type() === "error") console.log("  [console.error]", m.text());
});

let ok = true;
try {
  // 1) Accueil
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
  await page.getByRole("button", { name: /Démarrer l'enregistrement/ }).waitFor({ timeout: 30000 });
  await page.screenshot({ path: `${SHOTS}/1-accueil.png`, fullPage: true });
  log("Accueil chargé");

  // 2) Enregistrer ~2,5 s
  await page.getByRole("button", { name: /Démarrer l'enregistrement/ }).click();
  await page.getByRole("button", { name: /Arrêter l'enregistrement/ }).waitFor({ timeout: 10000 });
  await page.screenshot({ path: `${SHOTS}/2-enregistrement.png`, fullPage: true });
  log("Enregistrement en cours…");
  await page.waitForTimeout(2500);
  // Le bouton « respire » (scale animé) → on force le clic pour éviter le faux
  // négatif « element not stable » de Playwright.
  await page.getByRole("button", { name: /Arrêter l'enregistrement/ }).click({ force: true });

  // 3) La carte métadonnées apparaît
  await page.getByRole("heading", { name: "Votre profil" }).waitFor({ timeout: 10000 });
  await page.screenshot({ path: `${SHOTS}/3-audio-pret.png`, fullPage: true });
  log("Audio capturé, formulaire révélé");

  // 4) Remplir le formulaire
  await page.locator("#pseudonym").fill("PW_Test");
  await page.locator("#ageRange").selectOption("AGE_26_40");
  await page.locator("#gender").selectOption("FEMALE");
  await page.locator("#country").selectOption("CI");
  await page.locator("#region").fill("Abidjan");
  await page.locator("#nativeLanguage").fill("Dioula");
  await page.locator("#language").fill("Dioula");
  await page.locator("#transcript").fill("Test automatisé, avec virgule");
  await page.locator('input[type="checkbox"]').check();
  await page.screenshot({ path: `${SHOTS}/4-formulaire-rempli.png`, fullPage: true });
  log("Formulaire rempli");

  // 5) Soumettre
  await page.getByRole("button", { name: "Soumettre ma voix" }).click();
  await page.getByText(/Référence :/).waitFor({ timeout: 30000 });
  await page.screenshot({ path: `${SHOTS}/5-succes.png`, fullPage: true });
  log("Soumission réussie (écran de confirmation)");

  // 6) Page enregistrements (réservée à l'équipe)
  await loginAdmin(context);
  await page.goto(`${BASE}/recordings`, { waitUntil: "networkidle", timeout: 30000 });
  await page.getByText("PW_Test").first().waitFor({ timeout: 15000 });
  await page.screenshot({ path: `${SHOTS}/6-enregistrements.png`, fullPage: true });
  log("Enregistrement visible dans la liste");

  // 7) Export CSV
  const resp = await context.request.get(`${BASE}/api/export`);
  const csv = await resp.text();
  const hasRow = csv.includes("PW_Test") && csv.includes("Dioula");
  log(`Export CSV: ${resp.status()} — ligne PW_Test présente: ${hasRow}`);
  if (!hasRow) ok = false;

  console.log(ok ? "\nRESULT: PASS ✅" : "\nRESULT: FAIL ❌");
} catch (err) {
  ok = false;
  console.error("\nRESULT: FAIL ❌", err.message);
  await page.screenshot({ path: `${SHOTS}/error.png`, fullPage: true }).catch(() => {});
} finally {
  await browser.close();
  process.exit(ok ? 0 : 1);
}
