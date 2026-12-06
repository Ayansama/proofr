import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { getDb } from "@/db/client";
import { demoSessions } from "@/db/schema";
import { z } from "zod";

export const COOKIE_NAME = "proofr_demo";
export const SESSION_DAYS = 14;
const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
export function newToken() {
  return randomBytes(32).toString("base64url");
}
export function expiry() {
  return new Date(Date.now() + SESSION_DAYS * 86400000);
}
export async function findSession(token?: string) {
  if (!token || !tokenSchema.safeParse(token).success) return null;
  const rows = await getDb()
    .select({ id: demoSessions.id, expiresAt: demoSessions.expiresAt })
    .from(demoSessions)
    .where(
      and(
        eq(demoSessions.tokenHash, hashToken(token)),
        gt(demoSessions.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}
export async function createSession() {
  const token = newToken();
  const [row] = await getDb()
    .insert(demoSessions)
    .values({ tokenHash: hashToken(token), expiresAt: expiry() })
    .returning({ id: demoSessions.id, expiresAt: demoSessions.expiresAt });
  return { token, ...row };
}
export async function deleteSession(token?: string) {
  const session = await findSession(token);
  if (!session) return false;
  await getDb().delete(demoSessions).where(eq(demoSessions.id, session.id));
  return true;
}
