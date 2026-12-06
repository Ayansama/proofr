import { and, eq } from "drizzle-orm";
import { getDb, getPool } from "@/db/client";
import { companies, drafts, founders, profiles } from "@/db/schema";
import { profileFactsSchema } from "./profile";
import { makeDraftContext } from "./draft-generation";

export async function draftTarget(sessionId: string, slug: string) {
  const [profile] = await getDb().select({ facts: profiles.facts }).from(profiles).where(eq(profiles.sessionId, sessionId));
  const parsed = profileFactsSchema.safeParse(profile?.facts);
  if (!parsed.success) return null;
  const [row] = await getDb().select({ founderId: founders.id, slug: companies.slug, name: companies.name, sector: companies.sector, city: companies.city, description: companies.description, reason: companies.reason, founderName: founders.name, founderRole: founders.role, founderBackground: founders.background, companySource: companies.sourceUrl, founderSource: founders.sourceUrl }).from(companies).innerJoin(founders, eq(founders.companyId, companies.id)).where(eq(companies.slug, slug)).limit(1);
  if (!row) return null;
  return { founderId: row.founderId, context: makeDraftContext(parsed.data, row) };
}

export async function getOwnedDraft(sessionId: string, id: string) {
  const [row] = await getDb().select({ draft: drafts, slug: companies.slug, company: companies.name, founder: founders.name }).from(drafts).innerJoin(founders, eq(drafts.founderId, founders.id)).innerJoin(companies, eq(founders.companyId, companies.id)).where(and(eq(drafts.id, id), eq(drafts.sessionId, sessionId))).limit(1);
  return row ?? null;
}

export async function presentDraft(row: NonNullable<Awaited<ReturnType<typeof getOwnedDraft>>>, sessionId: string) {
  const target = await draftTarget(sessionId, row.slug);
  return { ...row.draft, slug: row.slug, company: row.company, founder: row.founder, stale: !target || target.context.fingerprint !== row.draft.fingerprint, facts: row.draft.evidenceFacts };
}

export async function reserveGeneration(sessionId: string) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(492271)");
    const result = await client.query<{ session_count: string; global_count: string }>("SELECT count(*) FILTER (WHERE session_id = $1)::text AS session_count, count(*)::text AS global_count FROM draft_generation_events WHERE created_at >= now() - interval '24 hours'", [sessionId]);
    const counts = result.rows[0];
    if (Number(counts.session_count) >= Number(process.env.DRAFT_SESSION_LIMIT ?? 10) || Number(counts.global_count) >= Number(process.env.DRAFT_GLOBAL_LIMIT ?? 100)) {
      await client.query("ROLLBACK");
      return false;
    }
    await client.query("INSERT INTO draft_generation_events (session_id) VALUES ($1)", [sessionId]);
    await client.query("COMMIT");
    return true;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function existingDraft(sessionId: string, founderId: string) {
  const [row] = await getDb().select().from(drafts).where(and(eq(drafts.sessionId, sessionId), eq(drafts.founderId, founderId))).limit(1);
  return row ?? null;
}

export async function saveGeneratedDraft(sessionId: string, founderId: string, generated: { subject: string; body: string; provider: string; evidenceIds: string[]; evidenceFacts: { id: string; label: string; value: string; source?: string }[] }, fingerprint: string, expectedUpdatedAt?: Date) {
  if (!expectedUpdatedAt) {
    const [inserted] = await getDb().insert(drafts).values({ sessionId, founderId, ...generated, fingerprint, updatedAt: new Date() }).onConflictDoNothing({ target: [drafts.sessionId, drafts.founderId] }).returning();
    return inserted ?? await existingDraft(sessionId, founderId);
  }
  const [updated] = await getDb().update(drafts).set({ ...generated, fingerprint, edited: "false", updatedAt: new Date() }).where(and(eq(drafts.sessionId, sessionId), eq(drafts.founderId, founderId), eq(drafts.updatedAt, expectedUpdatedAt))).returning();
  return updated ?? null;
}
