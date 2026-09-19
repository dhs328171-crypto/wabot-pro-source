import { db, sessionsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto, { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import type { Request, Response } from "express";

export const SESSION_COOKIE = "wa_sid";
export const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;

export interface SessionUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  isAdmin: boolean;
}

export interface SessionData {
  user: SessionUser;
  access_token?: string;
  refresh_token?: string;
  expires_at?: number;
}

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  if (!hashed || !salt) return false;
  try {
    const buf = (await scryptAsync(password, salt, 64)) as Buffer;
    const hashedBuf = Buffer.from(hashed, "hex");
    if (buf.length !== hashedBuf.length) return false;
    return timingSafeEqual(buf, hashedBuf);
  } catch {
    return false;
  }
}

export function getSessionId(req: Request): string | undefined {
  return req.cookies?.[SESSION_COOKIE];
}

export async function getSession(req: Request): Promise<SessionData | null> {
  const sid = getSessionId(req);
  if (!sid) return null;

  try {
    const [row] = await db
      .select()
      .from(sessionsTable)
      .where(eq(sessionsTable.id, sid));

    if (!row) return null;
    if (row.expiresAt < new Date()) {
      await db.delete(sessionsTable).where(eq(sessionsTable.id, sid));
      return null;
    }

    const data = JSON.parse(row.data) as SessionData;

    // Refresh isAdmin from DB to always have latest value
    if (data.user?.id) {
      const [dbUser] = await db.select({ isAdmin: usersTable.isAdmin }).from(usersTable).where(eq(usersTable.id, data.user.id));
      if (dbUser) data.user.isAdmin = dbUser.isAdmin;
    }

    return data;
  } catch {
    return null;
  }
}

export async function createSession(data: SessionData): Promise<string> {
  const sid = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL);

  await db.insert(sessionsTable).values({
    id: sid,
    userId: data.user.id,
    data: JSON.stringify(data),
    expiresAt,
  });

  return sid;
}

export async function clearSession(res: Response, sid: string | undefined) {
  if (sid) {
    try {
      await db.delete(sessionsTable).where(eq(sessionsTable.id, sid));
    } catch {}
  }
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}
