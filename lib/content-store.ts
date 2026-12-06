import { promises as fs } from "fs";
import path from "path";
import { cache } from "react";
import { classes as defaultClasses, type SchoolClass } from "@/data/site-data";
import {
  defaultSiteContent,
  type EditableContact,
  type SiteContent,
} from "@/data/site-content";

/**
 * Admin-editable content is stored as JSON on disk. Anything the admin has not
 * saved yet falls back to the defaults in /data.
 *
 * NOTE: this needs a server with a writable, persistent filesystem
 * (e.g. `next start` on a VPS). On serverless hosts such as Vercel the file
 * system is read-only/ephemeral — swap this module for a database there.
 */
const STORE_DIR = path.join(process.cwd(), "data", "store");
const STORE_FILE = path.join(STORE_DIR, "content.json");

export type EditableContent = {
  site: SiteContent;
  classes: SchoolClass[];
};

type StoredContent = {
  site?: Partial<SiteContent>;
  classes?: SchoolClass[];
};

async function readRaw(): Promise<StoredContent> {
  try {
    return JSON.parse(await fs.readFile(STORE_FILE, "utf8")) as StoredContent;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error("Failed to read content store, using defaults:", error);
    }
    return {};
  }
}

async function readStore(): Promise<EditableContent> {
  const stored = await readRaw();
  return {
    site: {
      ...defaultSiteContent,
      ...stored.site,
      contact: { ...defaultSiteContent.contact, ...stored.site?.contact },
    },
    classes: Array.isArray(stored.classes) ? stored.classes : defaultClasses,
  };
}

async function writeRaw(content: StoredContent) {
  await fs.mkdir(STORE_DIR, { recursive: true });
  // Write to a temp file then rename, so a crash never leaves half a file.
  const tmp = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(content, null, 2), "utf8");
  await fs.rename(tmp, STORE_FILE);
}

/** Cached per request so several components can share one read. */
export const getContent = cache(readStore);

export async function getSiteContent() {
  return (await getContent()).site;
}

export async function getContact() {
  return (await getContent()).site.contact;
}

export async function getClasses() {
  return (await getContent()).classes;
}

export async function getClassBySlug(slug: string) {
  return (await getClasses()).find((item) => item.slug === slug);
}

/** Saves only the given site fields; everything else is left as it was. */
export async function saveSiteFields(fields: Partial<SiteContent>) {
  const current = await readRaw();
  await writeRaw({ ...current, site: { ...current.site, ...fields } });
}

export async function saveContact(contact: EditableContact) {
  await saveSiteFields({ contact });
}

export async function saveClasses(classes: SchoolClass[]) {
  const current = await readRaw();
  await writeRaw({ ...current, classes });
}
