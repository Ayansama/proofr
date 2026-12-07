import { cookies } from "next/headers";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { companies, drafts, founders, outreachTracking, testSends } from "@/db/schema";
import { COOKIE_NAME, findSession } from "@/lib/session";

const inputSchema = z.strictObject({ draftId: z.uuid(), note: z.string().max(4000), status: z.enum(["not_contacted", "contacted_manually", "follow_up", "replied", "closed"]) });
export async function GET() {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const rows = await getDb().select({ id: drafts.id, founder: founders.name, company: companies.name, tracking: outreachTracking, send: testSends })
    .from(drafts).innerJoin(founders, eq(drafts.founderId, founders.id)).innerJoin(companies, eq(founders.companyId, companies.id))
    .leftJoin(outreachTracking, eq(outreachTracking.draftId, drafts.id)).leftJoin(testSends, eq(testSends.draftId, drafts.id))
    .where(eq(drafts.sessionId, session.id)).orderBy(desc(drafts.updatedAt));
  return Response.json({ items: rows.map((row) => ({ id: row.id, founder: row.founder, company: row.company, note: row.tracking?.note ?? "", status: row.tracking?.status ?? "not_contacted", send: row.send && { id: row.send.id, recipient: row.send.recipient, subject: row.send.subject, body: row.send.body, status: row.send.status, providerId: row.send.providerId, error: row.send.error, createdAt: row.send.createdAt } })) }, { headers: { "Cache-Control": "no-store" } });
}
export async function PATCH(request: Request) {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Review the note and status" }, { status: 400 });
  const [owned] = await getDb().select({ id: drafts.id }).from(drafts).where(and(eq(drafts.id, input.data.draftId), eq(drafts.sessionId, session.id))).limit(1);
  if (!owned) return Response.json({ error: "Draft not found" }, { status: 404 });
  await getDb().insert(outreachTracking).values({ draftId: owned.id, sessionId: session.id, note: input.data.note, status: input.data.status, updatedAt: new Date() })
    .onConflictDoUpdate({ target: outreachTracking.draftId, set: { note: input.data.note, status: input.data.status, updatedAt: new Date() } });
  return Response.json({ saved: true });
}
