import { existsSync, promises as fs } from "fs";
import path from "path";
import { list } from "@vercel/blob";
import { isBlobStorage } from "@/lib/content-store";

const IMAGE_EXT = /\.(jpe?g|png|webp|gif|svg|avif)$/i;

/** Local uploads live outside /public so they are served after a build too. */
export const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
/** Names we generate for uploads, e.g. 1764312345678-a1b2c3d4.jpg */
export const UPLOAD_NAME = /^[a-z0-9-]+\.(jpg|png|webp|gif)$/;
/** Uploads stored in Vercel Blob, e.g. https://abc.public.blob.vercel-storage.com/uploads/<name> */
const BLOB_UPLOAD_URL =
  /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/uploads\/([a-z0-9-]+\.(jpg|png|webp|gif))$/;

export const isUploadedImage = (src: string) =>
  src.startsWith("/uploads/") || BLOB_UPLOAD_URL.test(src);

/** File name shown in the admin for an uploaded image. */
export const uploadName = (src: string) => src.split("/").pop() ?? src;

async function listUploads(): Promise<string[]> {
  if (isBlobStorage()) {
    const urls: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: "uploads/", cursor, limit: 1000 });
      urls.push(...page.blobs.map((blob) => blob.url).filter((url) => BLOB_UPLOAD_URL.test(url)));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    // Names start with a timestamp, so sorting by name puts the newest first.
    return urls.sort((a, b) => uploadName(b).localeCompare(uploadName(a)));
  }
  return (await fs.readdir(UPLOAD_DIR).catch(() => []))
    .filter((name) => UPLOAD_NAME.test(name))
    .sort()
    .reverse()
    .map((name) => `/uploads/${name}`);
}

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

  return [...(await listUploads()), ...publicImages.sort()];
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
  // Uploads stored in Vercel Blob.
  return isBlobStorage() && BLOB_UPLOAD_URL.test(src);
}
