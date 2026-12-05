import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { DEFAULT_MAX_AUDIO_BYTES } from "./constants";

// Répertoire de stockage des fichiers audio, configurable via .env.
// Reste hors de /public : les fichiers sont servis via la route /api/audio/[id].
export function getStorageDir(): string {
  const dir = process.env.AUDIO_STORAGE_DIR || "uploads";
  return path.isAbsolute(dir) ? dir : path.join(/* turbopackIgnore: true */ process.cwd(), dir);
}

export function getMaxAudioBytes(): number {
  const raw = process.env.MAX_AUDIO_BYTES;
  const parsed = raw ? Number.parseInt(raw, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX_AUDIO_BYTES;
}

// Déduit une extension de fichier à partir du type MIME.
function extensionForMime(mime: string): string {
  const map: Record<string, string> = {
    "audio/webm": "webm",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/x-wav": "wav",
    "audio/mpeg": "mp3",
    "audio/mp4": "m4a",
  };
  return map[mime] ?? "bin";
}

// Écrit le fichier audio sur disque et renvoie le nom de fichier généré.
export async function saveAudioFile(
  buffer: Buffer,
  mimeType: string,
): Promise<string> {
  const dir = getStorageDir();
  await fs.mkdir(dir, { recursive: true });
  const fileName = `${randomUUID()}.${extensionForMime(mimeType)}`;
  await fs.writeFile(path.join(/* turbopackIgnore: true */ dir, fileName), buffer);
  return fileName;
}

// Lit un fichier audio depuis le disque. Bloque toute tentative de path traversal.
export async function readAudioFile(fileName: string): Promise<Buffer> {
  const safeName = path.basename(fileName); // neutralise "../" et séparateurs
  return fs.readFile(path.join(getStorageDir(), safeName));
}

// Supprime un fichier audio (best-effort, ignore l'absence).
export async function deleteAudioFile(fileName: string): Promise<void> {
  const safeName = path.basename(fileName);
  await fs.rm(path.join(getStorageDir(), safeName), { force: true });
}
