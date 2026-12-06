import { afterAll, describe, expect, it, vi } from "vitest";
import { getPool } from "@/db/client";
import { createSession } from "./session";
import { draftTarget, existingDraft, getOwnedDraft, presentDraft, reserveGeneration, saveGeneratedDraft } from "./draft-store";

describe.skipIf(!process.env.TEST_DATABASE_URL)("draft persistence", () => {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  const companyIds: string[] = [];
  const sessionIds: string[] = [];
  const eventIds: string[] = [];
  afterAll(async () => {
    for (const id of eventIds) await getPool().query("delete from draft_generation_events where id=$1", [id]);
    for (const id of sessionIds) await getPool().query("delete from demo_sessions where id=$1", [id]);
    for (const id of companyIds) await getPool().query("delete from companies where id=$1", [id]);
  });
  it("owns drafts, preserves edits, detects stale facts, and keeps global usage after reset", async () => {
    const first = await createSession(), second = await createSession();
    sessionIds.push(first.id, second.id);
    const slug = `draft-test-${crypto.randomUUID()}`;
    const company = await getPool().query<{ id: string }>("insert into companies(slug,name,website,sector,description,reason,source_url,checked_at) values($1,'Test Company','https://example.com','Software','Builds software','Test','https://example.com','2026-12-06') returning id", [slug]);
    const companyId = company.rows[0].id;
    companyIds.push(companyId);
    const founder = await getPool().query<{ id: string }>("insert into founders(company_id,name,role,source_url,checked_at) values($1,'Test Founder','Founder','https://example.com','2026-12-06') returning id", [companyId]);
    const founderId = founder.rows[0].id;
    const facts = { education: [], employers: [], skills: ["TypeScript"], interests: [], targetRoles: ["Software intern"], preferredCity: "" };
    await getPool().query("insert into profiles(session_id,facts) values($1,$2)", [first.id, JSON.stringify(facts)]);
    const target = await draftTarget(first.id, slug);
    expect(target?.founderId).toBe(founderId);
    const context = target!.context;
    const generated = { subject: "Test introduction", body: "Hi Test Founder, I work with TypeScript and would welcome a chance to learn more about your software team.", provider: "template", evidenceIds: ["founder-name", "profile-skills-0"], evidenceFacts: context.facts };
    const saved = await saveGeneratedDraft(first.id, founderId, generated, context.fingerprint);
    expect(saved).toBeTruthy();
    const duplicate = await saveGeneratedDraft(first.id, founderId, { ...generated, body: "late duplicate output" }, context.fingerprint);
    expect(duplicate?.body).toBe(generated.body);
    expect(await getOwnedDraft(second.id, saved!.id)).toBeNull();
    expect((await presentDraft((await getOwnedDraft(first.id, saved!.id))!, first.id)).stale).toBe(false);
    await getPool().query("update drafts set body='My saved edit', edited='true', updated_at=now() where id=$1", [saved!.id]);
    expect(await saveGeneratedDraft(first.id, founderId, generated, context.fingerprint, saved!.updatedAt)).toBeNull();
    expect((await existingDraft(first.id, founderId))?.body).toBe("My saved edit");
    await getPool().query("update profiles set facts=$2 where session_id=$1", [first.id, JSON.stringify({ ...facts, skills: ["Python"] })]);
    const stale = await presentDraft((await getOwnedDraft(first.id, saved!.id))!, first.id);
    expect(stale.stale).toBe(true);
    expect(stale.facts.find((fact) => fact.id === "profile-skills-0")?.value).toBe("TypeScript");
    expect(await reserveGeneration(first.id)).toBe(true);
    const event = await getPool().query<{ id: string }>("select id from draft_generation_events where session_id=$1", [first.id]);
    eventIds.push(...event.rows.map((row) => row.id));
    await getPool().query("delete from demo_sessions where id=$1", [first.id]);
    sessionIds.splice(sessionIds.indexOf(first.id), 1);
    const retained = await getPool().query("select count(*)::int as count from draft_generation_events where session_id is null");
    expect(retained.rows[0].count).toBeGreaterThan(0);
  }, 30000);
  it("enforces session and global limits in Neon", async () => {
    const first = await createSession(), second = await createSession();
    sessionIds.push(first.id, second.id);
    const baseline = await getPool().query<{ count: string }>("select count(*)::text as count from draft_generation_events where created_at >= now() - interval '24 hours'");
    vi.stubEnv("DRAFT_SESSION_LIMIT", "1");
    vi.stubEnv("DRAFT_GLOBAL_LIMIT", String(Number(baseline.rows[0].count) + 2));
    try {
      expect(await reserveGeneration(first.id)).toBe(true);
      expect(await reserveGeneration(first.id)).toBe(false);
      expect(await reserveGeneration(second.id)).toBe(true);
      const third = await createSession();
      sessionIds.push(third.id);
      expect(await reserveGeneration(third.id)).toBe(false);
      const events = await getPool().query<{ id: string }>("select id from draft_generation_events where session_id in ($1,$2)", [first.id, second.id]);
      eventIds.push(...events.rows.map((row) => row.id));
    } finally { vi.unstubAllEnvs(); }
  }, 30000);
});
