import { z } from "zod";

export const profileFactsSchema = z.object({
  education: z.array(z.string().trim().min(1).max(160)).max(10),
  employers: z.array(z.string().trim().min(1).max(160)).max(20),
  skills: z.array(z.string().trim().min(1).max(100)).max(30),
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

async function provider(url: string, key: string, model: string, text: string, kind: "groq" | "gemini") {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const prompt = `Extract only explicitly stated resume facts. Return a JSON object with arrays education, employers, skills, interests, targetRoles and string preferredCity. Use empty arrays and an empty string for missing facts. No inference. Resume:\n${text}`;
  try {
    const body = kind === "groq"
      ? { model, messages: [{ role: "user", content: prompt }], response_format: { type: "json_object" }, temperature: 0 }
      : { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0 } };
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...(kind === "groq" ? { Authorization: `Bearer ${key}` } : { "x-goog-api-key": key }) }, body: JSON.stringify(body), signal: controller.signal });
    if (!response.ok) throw new Error("Provider unavailable");
    const data = await response.json();
    const output = kind === "groq" ? data.choices?.[0]?.message?.content : data.candidates?.[0]?.content?.parts?.[0]?.text;
    return parseModelJson(output);
  } finally { clearTimeout(timeout); }
}

export async function extractProfile(text: string): Promise<{ facts: ProfileFacts | null; provider: "groq" | "gemini" | "manual" }> {
  if (process.env.GROQ_API_KEY && process.env.GROQ_MODEL) {
    try { return { facts: await provider("https://api.groq.com/openai/v1/chat/completions", process.env.GROQ_API_KEY, process.env.GROQ_MODEL, text, "groq"), provider: "groq" }; } catch { /* Try Gemini. */ }
  }
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_MODEL) {
    try { return { facts: await provider(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(process.env.GEMINI_MODEL)}:generateContent`, process.env.GEMINI_API_KEY, process.env.GEMINI_MODEL, text, "gemini"), provider: "gemini" }; } catch { /* Manual review remains available. */ }
  }
  return { facts: null, provider: "manual" };
}
