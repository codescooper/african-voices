// Vérifie que le contenu d'un fichier correspond bien au type audio annoncé
// (« magic bytes »), pour refuser un fichier quelconque renommé en audio.

function startsWith(buf: Buffer, bytes: number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) return false;
  return bytes.every((b, i) => buf[offset + i] === b);
}

const ascii = (s: string) => Array.from(s, (c) => c.charCodeAt(0));

export function audioMatchesMime(buf: Buffer, mime: string): boolean {
  switch (mime) {
    case "audio/webm": // conteneur Matroska/EBML
      return startsWith(buf, [0x1a, 0x45, 0xdf, 0xa3]);
    case "audio/ogg":
      return startsWith(buf, ascii("OggS"));
    case "audio/wav":
    case "audio/x-wav":
      return startsWith(buf, ascii("RIFF")) && startsWith(buf, ascii("WAVE"), 8);
    case "audio/mpeg": // tag ID3 ou trame MPEG (11 bits de synchro)
      return (
        startsWith(buf, ascii("ID3")) ||
        (buf.length > 1 && buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
      );
    case "audio/mp4": // boîte « ftyp » à l'octet 4 (iPhone / Safari)
      return startsWith(buf, ascii("ftyp"), 4);
    default:
      return false;
  }
}
