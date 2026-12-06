import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Single admin account configured with environment variables:
 *   ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_SESSION_SECRET
 * The session is a signed (HMAC-SHA256) cookie holding the username and expiry.
 */
export const SESSION_COOKIE = "flc_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function config() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!username || !password || !secret || secret.length < 32) return null;
  return { username, password, secret };
}

export function isAdminConfigured() {
  return config() !== null;
}

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function checkCredentials(username: string, password: string) {
  const cfg = config();
  if (!cfg) return false;
  // Evaluate both comparisons so timing doesn't reveal which one failed.
  const userOk = safeEqual(username, cfg.username);
  const passOk = safeEqual(password, cfg.password);
  return userOk && passOk;
}

export async function createSession() {
  const cfg = config();
  if (!cfg) throw new Error("Admin account is not configured");
  const expires = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const payload = `${Buffer.from(cfg.username).toString("base64url")}.${expires}`;
  const token = `${payload}.${sign(payload, cfg.secret)}`;

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const cfg = config();
  if (!cfg || !token) return false;

  const [user, expires, signature] = token.split(".");
  if (!user || !expires || !signature) return false;
  if (!safeEqual(signature, sign(`${user}.${expires}`, cfg.secret))) return false;
  if (Number(expires) < Date.now() / 1000) return false;
  return Buffer.from(user, "base64url").toString() === cfg.username;
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
