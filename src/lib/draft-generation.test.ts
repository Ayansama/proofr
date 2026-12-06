import { describe, expect, it, vi } from "vitest";
import { generateDraft, makeDraftContext, parseDraftOutput } from "./draft-generation";
import type { ProfileFacts } from "./profile";
import type { MatchCandidate } from "./matching";

const profile: ProfileFacts = { education: [], employers: [], skills: ["TypeScript"], interests: ["Developer tools"], targetRoles: ["Software intern"], preferredCity: "Bengaluru" };
const founder: MatchCandidate = { slug: "sample", name: "Sample Systems", sector: "Developer tools", city: "Bengaluru", description: "Developer tools for software teams", reason: "Relevant software product", founderName: "Anita Shah", founderRole: "Founder", founderBackground: null, companySource: "https://example.com/company", founderSource: "https://example.com/founder" };
const context = makeDraftContext(profile, founder);
const output = { subject: "Internship introduction", body: "Hi Anita, I work with TypeScript and admire Sample Systems. Could I learn more about your team and internship opportunities? Best regards", evidenceIds: ["profile-skills-0", "company-name", "founder-name"] };
const groq = (value: unknown) => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(value) } }] }) }) as Response;
const gemini = (value: unknown) => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(value) }] } }] }) }) as Response;

describe("draft generation", () => {
  it("uses stable sourced context and rejects evidence not supplied", () => {
    expect(context.facts.find((fact) => fact.id === "founder-name")?.source).toBe(founder.founderSource);
    expect(makeDraftContext(profile, founder).fingerprint).toBe(context.fingerprint);
    expect(makeDraftContext({ ...profile, skills: ["Python"] }, founder).fingerprint).not.toBe(context.fingerprint);
    expect(() => parseDraftOutput(JSON.stringify({ ...output, evidenceIds: ["made-up"] }), context.facts)).toThrow();
  });
  it("uses Groq once for valid output", async () => {
    const fetcher = vi.fn().mockResolvedValue(groq(output));
    expect(await generateDraft(context, { fetcher, groqKey: "key", groqModel: "model", geminiKey: "key", geminiModel: "model" })).toMatchObject({ provider: "groq", subject: output.subject });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("tries Gemini after malformed or rate limited Groq", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(groq({ ...output, evidenceIds: ["invalid"] })).mockResolvedValueOnce(gemini(output));
    expect((await generateDraft(context, { fetcher, groqKey: "key", groqModel: "model", geminiKey: "key", geminiModel: "model" })).provider).toBe("gemini");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("falls back to a labeled factual template when providers fail", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 429 });
    const result = await generateDraft(context, { fetcher, groqKey: "key", groqModel: "model", geminiKey: "key", geminiModel: "model" });
    expect(result.provider).toBe("template");
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(result.body).toContain("TypeScript");
    expect(result.body).not.toContain("hiring");
  });
  it("times out each provider once before using the template", async () => {
    vi.useFakeTimers();
    try {
      const fetcher = vi.fn((_url: string, init: RequestInit) => new Promise<Response>((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(new Error("timeout")))));
      const pending = generateDraft(context, { fetcher: fetcher as unknown as typeof fetch, groqKey: "key", groqModel: "model", geminiKey: "key", geminiModel: "model" });
      await vi.advanceTimersByTimeAsync(16000);
      expect((await pending).provider).toBe("template");
      expect(fetcher).toHaveBeenCalledTimes(2);
    } finally { vi.useRealTimers(); }
  });
});
