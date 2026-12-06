import { cookies } from "next/headers";
import { z } from "zod";
import { COOKIE_NAME, findSession } from "@/lib/session";
import { draftTarget, existingDraft, reserveGeneration, saveGeneratedDraft } from "@/lib/draft-store";
import { generateDraft } from "@/lib/draft-generation";
import { getDb } from "@/db/client";
import { draftPreviews } from "@/db/schema";

const requestSchema = z.object({ slug: z.string().min(1).max(120), replace: z.boolean().optional(), expectedUpdatedAt: z.iso.datetime().optional() });
export async function POST(request: Request) {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const input = requestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Choose a founder" }, { status: 400 });
  const target = await draftTarget(session.id, input.data.slug);
  if (!target) return Response.json({ error: "Confirm your profile and choose a listed founder" }, { status: 404 });
  const existing = await existingDraft(session.id, target.founderId);
  if (existing && !input.data.replace) return Response.json({ draft: existing, cached: true, replacementRequired: existing.edited === "true", stale: existing.fingerprint !== target.context.fingerprint });
  if (input.data.replace && (!existing || input.data.expectedUpdatedAt !== existing.updatedAt.toISOString())) return Response.json({ error: "This draft changed. Refresh before replacing it." }, { status: 409 });
  if (!await reserveGeneration(session.id)) return Response.json({ error: "Draft generation limit reached. Try again tomorrow." }, { status: 429 });
  const generated = await generateDraft(target.context);
  if (existing) {
    const [preview] = await getDb().insert(draftPreviews).values({ sessionId: session.id, founderId: target.founderId, ...generated, evidenceFacts: target.context.facts, fingerprint: target.context.fingerprint, expectedUpdatedAt: existing.updatedAt }).returning();
    return Response.json({ preview });
  }
  const draft = await saveGeneratedDraft(session.id, target.founderId, { ...generated, evidenceFacts: target.context.facts }, target.context.fingerprint);
  if (!draft) return Response.json({ error: "This draft changed while a new version was being prepared. Refresh before replacing it." }, { status: 409 });
  return Response.json({ draft, cached: false }, { status: existing ? 200 : 201 });
}
