import { createHash } from "node:crypto";
import { z } from "zod";
import { callModelJson } from "./llm-provider";
import type { ProfileFacts } from "./profile";
import type { MatchCandidate } from "./matching";
import { rankFounders } from "./matching";

export type DraftFact = { id: string; label: string; value: string; source?: string };
export type DraftContext = { profile: ProfileFacts; founder: MatchCandidate; facts: DraftFact[]; fingerprint: string };
export const draftOutputSchema = z.object({
  subject: z.string().trim().min(3).max(180),
  body: z.string().trim().min(40).max(4000),
  evidenceIds: z.array(z.string()).min(1).max(12),
});
export type DraftOutput = z.infer<typeof draftOutputSchema>;

export function makeDraftContext(profile: ProfileFacts, founder: MatchCandidate): DraftContext {
  const facts: DraftFact[] = [];
  for (const [field, label, limit] of [["employers", "Employer", 1], ["skills", "Skill", 2], ["interests", "Interest", 1], ["targetRoles", "Target role", 1]] as const) {
    profile[field].slice(0, limit).forEach((value, index) => facts.push({ id: `profile-${field}-${index}`, label, value }));
  }
  facts.push(
    { id: "founder-name", label: "Founder", value: `${founder.founderName}, ${founder.founderRole}`, source: founder.founderSource },
    { id: "company-name", label: "Company", value: founder.name, source: founder.companySource },
    { id: "company-sector", label: "Sector", value: founder.sector, source: founder.companySource },
    { id: "company-description", label: "Company description", value: founder.description, source: founder.companySource },
  );
  const match = rankFounders(profile, [founder])[0];
  if (match.reasons[0]) facts.push({ id: "match-0", label: "Match reason", value: match.reasons[0] });
  if (founder.founderBackground && facts.length < 12) facts.push({ id: "founder-background", label: "Founder background", value: founder.founderBackground, source: founder.founderSource });
  const fingerprint = createHash("sha256").update(JSON.stringify({ profile, founder })).digest("hex");
  return { profile, founder, facts, fingerprint };
}

export function parseDraftOutput(raw: string, facts: DraftFact[]): DraftOutput {
  const value = draftOutputSchema.parse(JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, "")));
  value.body = value.body
    .replace(/\b(have|bring) hands[\s\u2011-]*on experience with\b/gi, "am familiar with")
    .replace(/\bI have been following ([^.\n]+?) and am\b/gi, "I am");
  const allowed = new Set(facts.map((fact) => fact.id));
  if (value.evidenceIds.some((id) => !allowed.has(id))) throw new Error("Unknown evidence reference");
  if (/\b(student|recent graduate|graduated|pursuing studies|studying|enrolled|currently at|based in|live in|reside in|located in|currently working|hiring|experience with|have been following)\b/i.test(`${value.subject} ${value.body}`)) throw new Error("Unsupported status, opening, or experience claim");
  return value;
}

export function templateDraft(context: DraftContext): DraftOutput {
  const firstProfile = context.facts.find((fact) => fact.id.startsWith("profile-") && fact.id !== "profile-city");
  const subject = `Introduction about ${context.founder.name}`;
  const profileSentence = firstProfile ? `My background includes ${firstProfile.value}.` : "I am exploring internship opportunities.";
  return { subject, body: `Hi ${context.founder.founderName},\n\n${profileSentence} I am interested in the work at ${context.founder.name}. I would appreciate the chance to learn more about your team and whether there may be a suitable internship opportunity.\n\nThank you for your time.\n\nBest regards`, evidenceIds: ["founder-name", "company-name", ...(firstProfile ? [firstProfile.id] : [])] };
}

async function callProvider(kind: "groq" | "gemini", key: string, model: string, context: DraftContext, fetcher: typeof fetch) {
  const prompt = `Write a short respectful internship inquiry. Return one JSON object: {"subject":"...","body":"...","evidenceIds":["..."]}. Use at most 12 IDs from the facts below. Address the founder by first name. Mention skills as familiarity and target role as a goal. Ask whether relevant opportunities exist; do not imply an advertised opening. Do not infer education status, professional experience, residence, or prior familiarity with the company. Do not invent a sender name. Use only these facts: ${JSON.stringify(context.facts)}`;
  const groqResponseFormat = { type: "json_schema", json_schema: { name: "draft", strict: true, schema: { type: "object", properties: { subject: { type: "string" }, body: { type: "string" }, evidenceIds: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 12 } }, required: ["subject", "body", "evidenceIds"], additionalProperties: false } } };
  return parseDraftOutput(await callModelJson({ kind, key, model, prompt, fetcher, groqResponseFormat, reasoningEffort: "low" }), context.facts);
}

export async function generateDraft(context: DraftContext, options: { fetcher?: typeof fetch; groqKey?: string; groqModel?: string; geminiKey?: string; geminiModel?: string; onProviderError?: (provider: "groq" | "gemini", error: unknown) => void } = {}) {
  const fetcher = options.fetcher ?? fetch;
  const groqKey = options.groqKey ?? process.env.GROQ_API_KEY;
  const groqModel = options.groqModel ?? process.env.GROQ_MODEL;
  const geminiKey = options.geminiKey ?? process.env.GEMINI_API_KEY;
  const geminiModel = options.geminiModel ?? process.env.GEMINI_MODEL;
  if (groqKey && groqModel) try { return { ...await callProvider("groq", groqKey, groqModel, context, fetcher), provider: "groq" as const }; } catch (error) { options.onProviderError?.("groq", error); }
  if (geminiKey && geminiModel) try { return { ...await callProvider("gemini", geminiKey, geminiModel, context, fetcher), provider: "gemini" as const }; } catch (error) { options.onProviderError?.("gemini", error); }
  return { ...templateDraft(context), provider: "template" as const };
}
