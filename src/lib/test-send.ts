import { getPool } from "@/db/client";

export type TestSendStatus = "pending" | "provider_accepted" | "failed" | "uncertain";
export const testRecipient = () => process.env.TEST_RECIPIENT?.trim() ?? "";
export const sendConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL && testRecipient());

export async function reserveTestSend(sessionId: string, draftId: string, expected: { subject: string; body: string; updatedAt: string }) {
  const recipient = testRecipient();
  if (!sendConfigured()) return { kind: "unconfigured" as const };
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(492272)");
    const row = await client.query<{ id: string; subject: string; body: string; updated_at: Date }>(
      "SELECT id, subject, body, updated_at FROM drafts WHERE id=$1 AND session_id=$2 FOR UPDATE", [draftId, sessionId]);
    const draft = row.rows[0];
    if (!draft) { await client.query("ROLLBACK"); return { kind: "missing" as const }; }
    if (draft.subject !== expected.subject || draft.body !== expected.body || draft.updated_at.toISOString() !== expected.updatedAt) {
      await client.query("ROLLBACK"); return { kind: "changed" as const };
    }
    const existing = await client.query("SELECT id FROM test_sends WHERE draft_id=$1", [draftId]);
    if (existing.rowCount) { await client.query("ROLLBACK"); return { kind: "duplicate" as const }; }
    const counts = await client.query<{ session_count: string; global_count: string }>("SELECT count(*) FILTER (WHERE session_id=$1)::text AS session_count, count(*)::text AS global_count FROM test_sends WHERE created_at >= now() - interval '24 hours'", [sessionId]);
    if (Number(counts.rows[0].session_count) >= Number(process.env.TEST_SEND_SESSION_LIMIT ?? 3) || Number(counts.rows[0].global_count) >= Number(process.env.TEST_SEND_GLOBAL_LIMIT ?? 30)) {
      await client.query("ROLLBACK"); return { kind: "limited" as const };
    }
    const result = await client.query<{ id: string }>("INSERT INTO test_sends(session_id,draft_id,founder_id,recipient,subject,body) SELECT session_id,id,founder_id,$2,subject,body FROM drafts WHERE id=$1 RETURNING id", [draftId, recipient]);
    await client.query("COMMIT");
    return { kind: "reserved" as const, id: result.rows[0].id, recipient, subject: draft.subject, body: draft.body };
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function sendTestEmail(input: { id: string; recipient: string; subject: string; body: string }, fetcher: typeof fetch = fetch): Promise<{ status: TestSendStatus; providerId?: string; error?: string }> {
  try {
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `test-send/${input.id}` },
      body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL, to: [input.recipient], subject: input.subject, text: input.body }),
      signal: AbortSignal.timeout(15000),
    });
    const payload = await response.json().catch(() => ({})) as { id?: string; message?: string };
    if (response.ok && payload.id) return { status: "provider_accepted", providerId: payload.id };
    if (response.status === 409 || response.status >= 500) return { status: "uncertain", error: `Resend returned HTTP ${response.status}; check its dashboard before taking any further action.` };
    return { status: "failed", error: `Resend rejected the test send (HTTP ${response.status}).` };
  } catch {
    return { status: "uncertain", error: "Resend response was not confirmed. Check its dashboard before taking any further action." };
  }
}

export async function finishTestSend(id: string, result: Awaited<ReturnType<typeof sendTestEmail>>) {
  await getPool().query("UPDATE test_sends SET status=$2, provider_id=$3, error=$4, updated_at=now() WHERE id=$1 AND status='pending'", [id, result.status, result.providerId ?? null, result.error ?? null]);
}
