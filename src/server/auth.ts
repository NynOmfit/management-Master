import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

// Sessions: a random token lives in an httpOnly cookie; only its SHA-256 hash is stored in the database.
export const SESSION_COOKIE = "mm_session";
const SESSION_DAYS = 30;
const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;
const BCRYPT_ROUNDS = 10;

export type SessionUser = {
  id: string;
  name: string;
  phone: string;
  role: "ADMIN" | "STAFF";
  preferredLanguage: "mr" | "hi" | "en";
};

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function hashSecret(secret: string): Promise<string> {
  return bcrypt.hash(secret, BCRYPT_ROUNDS);
}

// Used when the phone number is unknown, so a wrong number takes as long as a wrong PIN.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-secret", BCRYPT_ROUNDS);

export type LoginResult =
  | { ok: true; user: SessionUser }
  | { ok: false; reason: "wrong" | "locked" };

export async function verifyLogin(phone: string, secret: string): Promise<LoginResult> {
  const user = await db.user.findUnique({ where: { phone } });
  if (!user || !user.active) {
    await bcrypt.compare(secret, DUMMY_HASH);
    return { ok: false, reason: "wrong" };
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) return { ok: false, reason: "locked" };

  const valid = await bcrypt.compare(secret, user.secretHash);
  if (!valid) {
    const failed = user.failedLogins + 1;
    const lock = failed >= MAX_FAILED_LOGINS;
    await db.user.update({
      where: { id: user.id },
      data: {
        failedLogins: lock ? 0 : failed,
        lockedUntil: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
      },
    });
    return { ok: false, reason: lock ? "locked" : "wrong" };
  }

  if (user.failedLogins > 0 || user.lockedUntil) {
    await db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
  }
  return {
    ok: true,
    user: { id: user.id, name: user.name, phone: user.phone, role: user.role, preferredLanguage: user.preferredLanguage },
  };
}

export async function startSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "true",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  store.delete(SESSION_COOKIE);
}

/** The logged-in person for this request, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;
  const u = session.user;
  return { id: u.id, name: u.name, phone: u.phone, role: u.role, preferredLanguage: u.preferredLanguage };
});

export function homePathFor(user: SessionUser): string {
  return user.role === "ADMIN" ? "/admin" : "/home";
}

/** Any logged-in person; otherwise go to the login page. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Managers only. Staff are sent to their own home screen. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/home");
  return user;
}

/** Staff only. Managers are sent to the dashboard. */
export async function requireStaff(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "STAFF") redirect("/admin");
  return user;
}

export async function deleteSessionsFor(userId: string): Promise<void> {
  await db.session.deleteMany({ where: { userId } });
}
