import { cookies } from "next/headers";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { testSends } from "@/db/schema";
import { COOKIE_NAME, findSession } from "@/lib/session";
import { finishTestSend, reserveTestSend, sendConfigured, sendTestEmail, testRecipient } from "@/lib/test-send";

const schema = z.strictObject({ draftId: z.uuid(), subject: z.string(), body: z.string(), updatedAt: z.iso.datetime() });
export async function GET() {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const sends = await getDb().select({ draftId: testSends.draftId }).from(testSends).where(eq(testSends.sessionId, session.id));
  return Response.json({ recipient: testRecipient(), configured: sendConfigured(), attemptedDraftIds: sends.map((send) => send.draftId).filter(Boolean) }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: Request) {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Invalid test send request" }, { status: 400 });
  const reservation = await reserveTestSend(session.id, input.data.draftId, input.data);
  if (reservation.kind !== "reserved") {
    const responses = { unconfigured: ["Test sending is not configured", 503], missing: ["Draft not found", 404], changed: ["Draft changed. Review the saved version again.", 409], duplicate: ["This draft already has a test send. See Outreach for its status.", 409], limited: ["Test send limit reached for the last 24 hours.", 429] } as const;
    const [error, status] = responses[reservation.kind];
    return Response.json({ error }, { status });
  }
  const result = await sendTestEmail(reservation);
  await finishTestSend(reservation.id, result);
  return Response.json({ id: reservation.id, status: result.status, error: result.error ?? null }, { status: result.status === "provider_accepted" ? 200 : result.status === "failed" ? 502 : 202 });
}
