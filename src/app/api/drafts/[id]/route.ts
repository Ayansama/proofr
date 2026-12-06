import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { drafts } from "@/db/schema";
import { COOKIE_NAME, findSession } from "@/lib/session";
import { getOwnedDraft, presentDraft } from "@/lib/draft-store";

const inputSchema = z.object({ subject: z.string().trim().min(3).max(180), body: z.string().trim().min(20).max(4000) });
type Context = { params: Promise<{ id: string }> };
export async function GET(_request: Request, { params }: Context) {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const id = (await params).id;
  if (!z.uuid().safeParse(id).success) return Response.json({ error: "Draft not found" }, { status: 404 });
  const row = await getOwnedDraft(session.id, id);
  if (!row) return Response.json({ error: "Draft not found" }, { status: 404 });
  return Response.json({ draft: await presentDraft(row, session.id) }, { headers: { "Cache-Control": "no-store" } });
}
export async function PATCH(request: Request, { params }: Context) {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Review the subject and message" }, { status: 400 });
  const id = (await params).id;
  if (!z.uuid().safeParse(id).success) return Response.json({ error: "Draft not found" }, { status: 404 });
  const [draft] = await getDb().update(drafts).set({ ...input.data, edited: "true", updatedAt: new Date() }).where(and(eq(drafts.id, id), eq(drafts.sessionId, session.id))).returning();
  if (!draft) return Response.json({ error: "Draft not found" }, { status: 404 });
  return Response.json({ draft });
}
