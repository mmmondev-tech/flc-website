import { existsSync, promises as fs } from "fs";
import path from "path";

const IMAGE_EXT = /\.(jpe?g|png|webp|gif|svg|avif)$/i;

/** Uploaded images live outside /public so they are served after a build too. */
export const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
/** Names we generate for uploads, e.g. 1764312345678-a1b2c3d4.jpg */
export const UPLOAD_NAME = /^[a-z0-9-]+\.(jpg|png|webp|gif)$/;

/** Lists uploads (newest first) followed by images under /public/images. */
export async function listSiteImages(): Promise<string[]> {
  const root = path.join(process.cwd(), "public", "images");
  const publicImages: string[] = [];

  async function walk(dir: string, prefix: string, depth: number) {
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      if (entry.isDirectory() && depth > 0) {
        await walk(path.join(dir, entry.name), `${prefix}${entry.name}/`, depth - 1);
      } else if (entry.isFile() && IMAGE_EXT.test(entry.name)) {
        publicImages.push(`/images/${prefix}${entry.name}`);
      }
    }
  }
  await walk(root, "", 1);

  const uploads = (await fs.readdir(UPLOAD_DIR).catch(() => []))
    .filter((name) => UPLOAD_NAME.test(name))
    .sort()
    .reverse()
    .map((name) => `/uploads/${name}`);

  return [...uploads, ...publicImages.sort()];
}

/** True if src points at an image that exists on this site. */
export function isSiteImage(src: string) {
  if (src.includes("..")) return false;
  if (src.startsWith("/images/")) {
    return IMAGE_EXT.test(src) && existsSync(path.join(process.cwd(), "public", src));
  }
  if (src.startsWith("/uploads/")) {
    const name = src.slice("/uploads/".length);
    return UPLOAD_NAME.test(name) && existsSync(path.join(UPLOAD_DIR, name));
  }
  return false;
}
