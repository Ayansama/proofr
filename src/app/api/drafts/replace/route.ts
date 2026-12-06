import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { companies, draftPreviews, drafts, founders } from "@/db/schema";
import { draftTarget } from "@/lib/draft-store";
import { COOKIE_NAME, findSession } from "@/lib/session";

const schema = z.object({ previewId: z.uuid() });
export async function POST(request: Request) {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Choose a preview" }, { status: 400 });
  const [preview] = await getDb().select().from(draftPreviews).where(and(eq(draftPreviews.id, input.data.previewId), eq(draftPreviews.sessionId, session.id))).limit(1);
  if (!preview || Date.now() - preview.createdAt.getTime() > 15 * 60_000) return Response.json({ error: "Preview expired. Prepare a new draft." }, { status: 404 });
  const [current] = await getDb().select({ slug: companies.slug }).from(founders).innerJoin(companies, eq(founders.companyId, companies.id)).where(eq(founders.id, preview.founderId)).limit(1);
  const target = current && await draftTarget(session.id, current.slug);
  if (!target || target.context.fingerprint !== preview.fingerprint) return Response.json({ error: "Profile or founder facts changed. Prepare a new preview." }, { status: 409 });
  const [draft] = await getDb().update(drafts).set({ subject: preview.subject, body: preview.body, provider: preview.provider, evidenceIds: preview.evidenceIds, evidenceFacts: preview.evidenceFacts, fingerprint: preview.fingerprint, edited: "false", updatedAt: new Date() }).where(and(eq(drafts.sessionId, session.id), eq(drafts.founderId, preview.founderId), eq(drafts.updatedAt, preview.expectedUpdatedAt))).returning();
  if (!draft) return Response.json({ error: "Saved draft changed. Review it before replacing." }, { status: 409 });
  await getDb().delete(draftPreviews).where(eq(draftPreviews.id, preview.id));
  return Response.json({ draft });
}
