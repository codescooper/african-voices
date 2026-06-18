// Sérialisation CSV conforme RFC 4180, sans dépendance externe.
// Un champ est entre guillemets s'il contient une virgule, un guillemet ou un
// saut de ligne ; les guillemets internes sont doublés.

type CsvValue = string | number | boolean | null | undefined;

function escapeField(value: CsvValue): string {
  if (value === null || value === undefined) return "";
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function toCsv(headers: string[], rows: CsvValue[][]): string {
  const lines = [headers.map(escapeField).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeField).join(","));
  }
  // CRLF : séparateur de ligne standard pour une compatibilité maximale (Excel inclus).
  return lines.join("\r\n");
}

// Préfixe BOM UTF-8 : force Excel à interpréter le fichier en UTF-8
// (sinon les accents et noms de langues africaines s'affichent mal).
// U+FEFF, construit via fromCharCode pour ne pas insérer de caractère invisible
// dans le code source.
export const UTF8_BOM = String.fromCharCode(0xfeff);
