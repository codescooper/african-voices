// Vérifie que les pages et API réservées à l'équipe refusent l'accès sans
// session, et que les pages publiques de collecte restent ouvertes.
// Usage : [E2E_BASE=http://localhost:3000] node e2e-security.mjs
// N'écrit rien en base : le PATCH vise un identifiant inexistant et doit être
// refusé AVANT tout accès à la base.

const BASE = process.env.E2E_BASE || "http://localhost:3000";

const checks = [
  // [méthode, chemin, statuts attendus, description]
  ["GET", "/", [200], "accueil (contribuer) public"],
  ["GET", "/transcribe", [200], "transcription publique"],
  ["GET", "/ecosystem-crm/login", [200], "page de connexion"],
  ["GET", "/admin/transcriptions", [307], "modération → connexion"],
  ["GET", "/recordings", [307], "liste des enregistrements → connexion"],
  ["GET", "/ecosystem-crm", [307], "CRM → connexion"],
  ["GET", "/api/transcriptions", [401], "liste des transcriptions"],
  ["PATCH", "/api/transcriptions/e2e-inexistant", [401], "modération via API"],
  ["GET", "/api/contributions", [401], "liste des contributions"],
  ["GET", "/api/export", [401], "export CSV"],
  ["GET", "/api/ecosystem-crm/people", [401], "API CRM"],
  ["GET", "/api/admin/ecosystem-crm/settings", [401], "réglages CRM"],
];

let ok = true;
for (const [method, path, expected, label] of checks) {
  const init = { method, redirect: "manual" };
  if (method === "PATCH") {
    init.headers = { "content-type": "application/json" };
    init.body = JSON.stringify({ status: "APPROVED" });
  }
  const res = await fetch(BASE + path, init);
  const pass = expected.includes(res.status);
  if (!pass) ok = false;
  console.log(`${pass ? "✓" : "✗"} ${method} ${path} → ${res.status} (${label})`);
}

// Upload d'un faux audio (texte renommé) : doit être refusé (415) sans écriture.
const fd = new FormData();
fd.append("metadata", JSON.stringify({
  pseudonym: "e2e", ageRange: "AGE_26_40", gender: "UNDISCLOSED",
  country: "CI", nativeLanguage: "Dioula", language: "Dioula", consent: true, durationMs: 1000,
}));
fd.append("audio", new Blob(["pas un audio"], { type: "audio/webm" }), "faux.webm");
const up = await fetch(`${BASE}/api/contributions`, { method: "POST", body: fd });
const upOk = up.status === 415; // refusé par la vérification du contenu
if (!upOk) ok = false;
console.log(`${upOk ? "✓" : "✗"} POST /api/contributions (faux audio) → ${up.status}`);

// Contribution déclarée « moins de 18 ans » : refusée (422, données invalides) avant tout stockage.
const fdMinor = new FormData();
fdMinor.append("metadata", JSON.stringify({
  pseudonym: "e2e", ageRange: "UNDER_18", gender: "UNDISCLOSED",
  country: "CI", nativeLanguage: "Dioula", language: "Dioula", consent: true, durationMs: 1000,
}));
fdMinor.append("audio", new Blob(["pas un audio"], { type: "audio/webm" }), "mineur.webm");
const minor = await fetch(`${BASE}/api/contributions`, { method: "POST", body: fdMinor });
const minorOk = minor.status === 422;
if (!minorOk) ok = false;
console.log(`${minorOk ? "✓" : "✗"} POST /api/contributions (moins de 18 ans) → ${minor.status}`);

// Page publique de consentement.
const cons = await fetch(`${BASE}/consentement`, { redirect: "manual" });
const consOk = cons.status === 200;
if (!consOk) ok = false;
console.log(`${consOk ? "✓" : "✗"} GET /consentement → ${cons.status}`);

console.log(ok ? "\nRESULT: PASS ✅" : "\nRESULT: FAIL ❌");
process.exit(ok ? 0 : 1);
