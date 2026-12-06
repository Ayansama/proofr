import { describe, expect, it } from "vitest";
import { generateDraft, makeDraftContext } from "./draft-generation";

const context = makeDraftContext(
  { education: ["Test University"], employers: [], skills: ["TypeScript", "PostgreSQL"], interests: ["Payments"], targetRoles: ["Software Engineering Intern"], preferredCity: "Bengaluru" },
  { slug: "example-payments", name: "Example Payments", sector: "Payments", city: "Bengaluru", description: "Builds fictional payment software for merchants", reason: "Synthetic test company", founderName: "Anita Shah", founderRole: "Founder", founderBackground: null, companySource: "https://example.com/company", founderSource: "https://example.com/founder" },
);
describe.runIf(process.env.LIVE_DRAFT_SMOKE === "1")("live synthetic draft generation", () => {
  it("accepts a Groq draft", async () => {
    const result = await generateDraft(context, { geminiKey: "", fetcher: async (input, init) => { const response = await fetch(input, init); const data = await response.clone().json(); console.log("Groq content", data.choices?.[0]?.message?.content ?? data.error?.message); return response; }, onProviderError: (provider, error) => console.log(provider, error) });
    console.log("Groq synthetic draft:", JSON.stringify(result));
    expect(result.provider).toBe("groq");
  }, 20000);
  it("accepts a Gemini draft", async () => {
    const result = await generateDraft(context, { groqKey: "", fetcher: async (input, init) => { const response = await fetch(input, init); const data = await response.clone().json(); console.log("Gemini content", data.candidates?.[0]?.content?.parts?.[0]?.text ?? data.error?.message); return response; }, onProviderError: (provider, error) => console.log(provider, error) });
    console.log("Gemini synthetic draft:", JSON.stringify(result));
    expect(result.provider).toBe("gemini");
  }, 20000);
});
