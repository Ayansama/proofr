import { z } from "zod";
import { callModelJson } from "./llm-provider";

export const profileFactsSchema = z.object({
  education: z.array(z.string().trim().min(1).max(160)).max(10),
  employers: z.array(z.string().trim().min(1).max(160)).max(20),
  skills: z.array(z.string().trim().min(1).max(100)).max(100),
  interests: z.array(z.string().trim().min(1).max(100)).max(20),
  targetRoles: z.array(z.string().trim().min(1).max(100)).max(15),
  preferredCity: z.string().trim().max(100),
}).refine((facts) => facts.education.length + facts.employers.length + facts.skills.length + facts.interests.length + facts.targetRoles.length > 0, "Add at least one profile fact");
export type ProfileFacts = z.infer<typeof profileFactsSchema>;
export const emptyProfile: ProfileFacts = { education: [], employers: [], skills: [], interests: [], targetRoles: [], preferredCity: "" };

export function parseModelJson(input: string): ProfileFacts {
  const parsed = JSON.parse(input.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  return profileFactsSchema.parse(parsed);
}

async function provider(key: string, model: string, text: string, kind: "groq" | "gemini") {
  const prompt = `Extract only explicitly stated resume facts. Return a JSON object with arrays education, employers, skills, interests, targetRoles and string preferredCity. Limits: 10 education, 20 employers, 100 skills, 20 interests, and 15 targetRoles. Each entry must be at most 100 characters (160 for education and employers); preferredCity at most 100 characters. Deduplicate skills. Use empty arrays and an empty string for missing facts. No inference. Resume:\n${text}`;
  return parseModelJson(await callModelJson({ kind, key, model, prompt }));
}

export async function extractProfile(text: string): Promise<{ facts: ProfileFacts | null; provider: "groq" | "gemini" | "manual" }> {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const groqModel = process.env.GROQ_MODEL?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const geminiModel = process.env.GEMINI_MODEL?.trim();
  if (groqKey && groqModel) {
    try { return { facts: await provider(groqKey, groqModel, text, "groq"), provider: "groq" }; } catch (error) { console.warn("Profile extraction: Groq failed", error instanceof Error ? error.name : "unknown"); }
  }
  if (geminiKey && geminiModel) {
    try { return { facts: await provider(geminiKey, geminiModel, text, "gemini"), provider: "gemini" }; } catch (error) { console.warn("Profile extraction: Gemini failed", error instanceof Error ? error.name : "unknown"); }
  }
  return { facts: null, provider: "manual" };
}
