import { chromium } from "playwright";
import { mkdir } from "fs/promises";

// Usage : ADMIN_PASSWORD=... [E2E_BASE=http://localhost:3000] node <script>
const BASE = process.env.E2E_BASE || "http://localhost:3000";
const SHOTS = "e2e-shots";
const log = (...a) => console.log("•", ...a);
// Texte unique par exécution : le script reste rejouable sur la même base.
const TXT = `Salaam aleekum, naka nga def ? (${Date.now()})`;

// Les pages équipe (enregistrements, modération, export) exigent une session.
async function loginAdmin(context) {
  const res = await context.request.post(`${BASE}/api/admin/login`, {
    data: { password: process.env.ADMIN_PASSWORD || "" },
  });
  if (!res.ok()) throw new Error(`Connexion admin refusée (${res.status()}) — ADMIN_PASSWORD défini ?`);
}
await mkdir(SHOTS, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
let ok = true;

// Carte (.glass) contenant le textarea d'un enregistrement donné.
// NB : le textarea disparaît une fois la transcription soumise — n'utiliser ce
// locator que tant que le formulaire est affiché.
const cardFor = (id) =>
  page.locator("div.glass").filter({ has: page.locator(`#${id}`) });

try {
  // 1) /transcribe : cibler une carte précise et soumettre
  await page.goto(`${BASE}/transcribe`, { waitUntil: "networkidle", timeout: 60000 });
  const firstTextarea = page.locator('textarea[id^="t-"]').first();
  await firstTextarea.waitFor({ timeout: 15000 });
  const tid = await firstTextarea.getAttribute("id"); // t-<recordingId>
  log(`Carte ciblée : ${tid}`);
  await page.screenshot({ path: `${SHOTS}/t1-transcribe.png`, fullPage: true });

  const card = cardFor(tid);
  await card.locator("textarea").fill(TXT);
  await card.getByRole("button", { name: "Soumettre" }).click();
  await page.getByText(/Merci !/).waitFor({ timeout: 20000 }); // assertion page
  await page.screenshot({ path: `${SHOTS}/t2-soumise.png`, fullPage: true });
  log("Transcription soumise (statut pending)");

  // 2) Compteur incrémenté après rechargement (la carte affiche 1 transcription)
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText("1 transcription", { exact: false }).first().waitFor({ timeout: 15000 });
  log("Compteur de transcriptions visible (1)");

  // 3) Anti-doublon : RE-cibler la MÊME carte, resoumettre -> refusé
  const cardAgain = cardFor(tid);
  await cardAgain.locator("textarea").fill("Tentative de doublon sur le même audio");
  await cardAgain.getByRole("button", { name: "Soumettre" }).click();
  await page.getByText(/déjà transcrit/).waitFor({ timeout: 20000 }); // assertion page
  log("Anti-doublon vérifié (même personne + même audio refusés)");

  // 4) Admin : approuver (connexion requise)
  await loginAdmin(context);
  await page.goto(`${BASE}/admin/transcriptions`, { waitUntil: "networkidle", timeout: 30000 });
  const adminCard = page
    .locator("div.glass")
    .filter({ hasText: TXT });
  await adminCard.waitFor({ timeout: 15000 });
  await page.screenshot({ path: `${SHOTS}/t3-admin.png`, fullPage: true });
  await adminCard.getByRole("button", { name: /Approuver/ }).click();
  await adminCard.getByText("Approuvée").waitFor({ timeout: 15000 });
  await page.screenshot({ path: `${SHOTS}/t4-approuvee.png`, fullPage: true });
  log("Modération admin : transcription approuvée");

  // 5) Vérifier via API
  const resp = await context.request.get(`${BASE}/api/transcriptions?status=APPROVED`);
  const json = await resp.json();
  const approved = (json.transcriptions || []).some(
    (t) => t.text === TXT,
  );
  log(`API : transcription approuvée présente = ${approved}`);
  if (!approved) ok = false;

  console.log(ok ? "\nRESULT: PASS ✅" : "\nRESULT: FAIL ❌");
} catch (err) {
  ok = false;
  console.error("\nRESULT: FAIL ❌", err.message);
  await page.screenshot({ path: `${SHOTS}/t-error.png`, fullPage: true }).catch(() => {});
} finally {
  await browser.close();
  process.exit(ok ? 0 : 1);
}
