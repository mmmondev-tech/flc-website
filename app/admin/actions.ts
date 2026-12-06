"use server";

import { randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  checkCredentials,
  createSession,
  destroySession,
  isAdminConfigured,
  requireAdmin,
} from "@/lib/auth";
import {
  getClasses,
  saveClasses,
  saveContact,
  saveSiteFields,
} from "@/lib/content-store";
import { isBlobStorage } from "@/lib/content-store";
import { UPLOAD_DIR, isSiteImage } from "@/lib/images";
import { normalizeMessengerLink } from "@/lib/messenger";
import type { SchoolClass } from "@/data/site-data";
import type { EditableTeacher, GalleryPhoto } from "@/data/site-content";

export type FormState = { error?: string; success?: string };

const text = (formData: FormData, key: string, max = 500) =>
  String(formData.get(key) ?? "").trim().slice(0, max);

const texts = (formData: FormData, key: string, max = 500) =>
  formData.getAll(key).map((v) => String(v).trim().slice(0, max));

const lines = (value: string) =>
  value.split("\n").map((line) => line.trim()).filter(Boolean);

/** Public pages are statically rendered — refresh them after every edit. */
function refreshSite() {
  revalidatePath("/", "layout");
}

// ---------- Auth ----------

export async function loginAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isAdminConfigured()) {
    return { error: "Admin account is not configured on the server." };
  }
  const username = text(formData, "username", 100);
  const password = String(formData.get("password") ?? "").slice(0, 200);

  if (!checkCredentials(username, password)) {
    // Small delay to slow down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "Incorrect username or password." };
  }

  await createSession();
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

// ---------- Contact ----------

export async function saveContactAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const contact = {
    address: text(formData, "address"),
    phone: text(formData, "phone", 200),
    email: text(formData, "email", 200),
    telegram: text(formData, "telegram", 200),
    messengerUrl: normalizeMessengerLink(text(formData, "messengerUrl", 300)),
  };

  if (contact.messengerUrl === null) {
    return {
      error:
        "Messenger link not recognised. Paste your Facebook page link, e.g. https://www.facebook.com/flceducation",
    };
  }
  if (!contact.address || !contact.phone || !contact.email) {
    return { error: "Address, phone and email are required." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
    return { error: "Please enter a valid email address." };
  }

  await saveContact({ ...contact, messengerUrl: contact.messengerUrl });
  refreshSite();
  return { success: "Contact details saved." };
}

// ---------- Classes ----------

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function saveClassAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const originalSlug = text(formData, "originalSlug", 100);
  const title = text(formData, "title", 150);
  const slug = text(formData, "slug", 100) || slugify(title);
  const status = text(formData, "status", 20);
  const image = text(formData, "image", 300);

  const providers = formData.getAll("paymentProvider").map(String);
  const accountNames = formData.getAll("paymentAccountName").map(String);
  const accountNumbers = formData.getAll("paymentAccountNumber").map(String);

  const item: SchoolClass = {
    slug,
    title,
    level: text(formData, "level", 100),
    status: status === "ongoing" ? "ongoing" : "upcoming",
    schedule: text(formData, "schedule", 200),
    duration: text(formData, "duration", 100),
    fee: text(formData, "fee", 100),
    startDate: text(formData, "startDate", 100),
    image,
    description: text(formData, "description", 3000),
    outcomes: text(formData, "outcomes", 3000)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    paymentOptions: providers
      .map((provider, i) => ({
        provider: provider.trim(),
        accountName: (accountNames[i] ?? "").trim(),
        accountNumber: (accountNumbers[i] ?? "").trim(),
      }))
      .filter((p) => p.provider || p.accountNumber),
  };

  if (!item.title) return { error: "Class title is required." };
  if (!SLUG_PATTERN.test(item.slug)) {
    return {
      error: "URL slug may only use lowercase letters, numbers and dashes.",
    };
  }
  if (!item.schedule || !item.fee) {
    return { error: "Schedule and fee are required." };
  }
  if (!isSiteImage(item.image)) {
    return {
      error: "Please choose a class photo from the list or upload one.",
    };
  }
  if (item.paymentOptions.some((p) => !p.provider || !p.accountNumber)) {
    return { error: "Each payment option needs a provider and an account number." };
  }

  const classes = await getClasses();
  const duplicate = classes.some(
    (c) => c.slug === item.slug && c.slug !== originalSlug,
  );
  if (duplicate) return { error: `Another class already uses "${item.slug}".` };

  const next = originalSlug
    ? classes.map((c) => (c.slug === originalSlug ? item : c))
    : [...classes, item];

  if (originalSlug && !classes.some((c) => c.slug === originalSlug)) {
    return { error: "This class no longer exists. It may have been deleted." };
  }

  await saveClasses(next);
  refreshSite();
  redirect("/admin/classes?saved=1");
}

export async function deleteClassAction(formData: FormData) {
  await requireAdmin();
  const slug = text(formData, "slug", 100);
  const classes = await getClasses();
  await saveClasses(classes.filter((c) => c.slug !== slug));
  refreshSite();
  redirect("/admin/classes?deleted=1");
}

// ---------- Image upload ----------

// Vercel rejects request bodies over 4.5 MB, so keep uploads under 4 MB.
// The admin's browser shrinks bigger photos before sending them.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Detects the real image type from the file's first bytes (not its name). */
function detectImageType(bytes: Uint8Array): string | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0xff, 0xd8, 0xff)) return "jpg";
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (starts(0x47, 0x49, 0x46, 0x38)) return "gif";
  if (
    starts(0x52, 0x49, 0x46, 0x46) &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

export type UploadResult = { url?: string; error?: string };

export async function uploadImageAction(formData: FormData): Promise<UploadResult> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose an image file." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Image is too large. Please use a file under 4 MB." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = detectImageType(bytes);
  if (!ext) return { error: "Only JPG, PNG, WebP or GIF images can be uploaded." };

  const name = `${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;
  if (isBlobStorage()) {
    const blob = await put(`uploads/${name}`, Buffer.from(bytes), {
      access: "public",
      addRandomSuffix: false,
      contentType: ext === "jpg" ? "image/jpeg" : `image/${ext}`,
    });
    return { url: blob.url };
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return { url: `/uploads/${name}` };
}

// ---------- Home & About ----------

export async function saveHomeAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const heroTitle = text(formData, "heroTitle", 200);
  const heroHighlight = text(formData, "heroHighlight", 200);
  const heroImages = texts(formData, "heroImage", 300);

  if (!heroTitle) return { error: "Hero title is required." };
  if (heroHighlight && !heroTitle.includes(heroHighlight)) {
    return { error: "The gold highlight must be words copied exactly from the hero title." };
  }
  if (heroImages.length !== 4 || !heroImages.every(isSiteImage)) {
    return { error: "Please choose all four hero photos." };
  }

  await saveSiteFields({
    heroTitle,
    heroHighlight,
    heroSubtitle: text(formData, "heroSubtitle", 1000),
    heroImages,
    aboutTitle: text(formData, "aboutTitle", 200),
    aboutParagraphOne: text(formData, "aboutParagraphOne", 3000),
    aboutParagraphTwo: text(formData, "aboutParagraphTwo", 3000),
    visionText: text(formData, "visionText", 1000),
    missionItems: lines(text(formData, "missionItems", 3000)),
  });
  refreshSite();
  return { success: "Home & About saved." };
}

// ---------- Teachers ----------

export async function saveTeachersAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const names = texts(formData, "teacherName", 100);
  const roles = texts(formData, "teacherRole", 150);
  const bios = texts(formData, "teacherBio", 1500);
  const images = texts(formData, "teacherImage", 300);

  const teachers: EditableTeacher[] = names.map((name, i) => ({
    name,
    role: roles[i] ?? "",
    bio: bios[i] ?? "",
    image: images[i] ?? "",
  }));

  if (teachers.some((t) => !t.name)) return { error: "Every teacher needs a name." };
  if (teachers.some((t) => !isSiteImage(t.image))) {
    return { error: "Please choose a photo for every teacher." };
  }

  await saveSiteFields({ teachers });
  refreshSite();
  return { success: "Teachers saved." };
}

// ---------- Gallery ----------

export async function saveGalleryAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const srcs = texts(formData, "photoSrc", 300);
  const alts = texts(formData, "photoAlt", 300);
  const captions = texts(formData, "photoCaption", 150);

  const gallery: GalleryPhoto[] = srcs.map((src, i) => ({
    src,
    alt: alts[i] || captions[i] || "FLC Education photo",
    caption: captions[i] ?? "",
  }));

  if (!gallery.every((p) => isSiteImage(p.src))) {
    return { error: "Please choose an image for every gallery photo." };
  }

  await saveSiteFields({ gallery });
  refreshSite();
  return { success: "Gallery saved." };
}
