import { afterEach, describe, expect, it, vi } from "vitest";
import { extractProfile, parseModelJson, profileFactsSchema } from "./profile";

describe("profile extraction", () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
  it("rejects unsupported or malformed model output", () => {
    expect(() => parseModelJson("not json")).toThrow();
    expect(() => parseModelJson('{"education":[]}')).toThrow();
    expect(profileFactsSchema.safeParse({ education: [], employers: [], skills: [], interests: [], targetRoles: [], preferredCity: "" }).success).toBe(false);
  });
  it("keeps manual completion available without provider credentials", async () => {
    vi.stubEnv("GROQ_API_KEY", ""); vi.stubEnv("GEMINI_API_KEY", "");
    expect(await extractProfile("University of Michigan, React engineering" )).toEqual({ facts: null, provider: "manual" });
  });
  it("uses Groq first and accepts only validated facts", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-key"); vi.stubEnv("GROQ_MODEL", "test-model");
    vi.stubEnv("GEMINI_API_KEY", "test-key"); vi.stubEnv("GEMINI_MODEL", "test-model");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify({ education: ["Test University"], employers: [], skills: [], interests: [], targetRoles: [], preferredCity: "" }) } }] }) });
    vi.stubGlobal("fetch", fetchMock);
    expect(await extractProfile("Studied at Test University.")).toMatchObject({ provider: "groq", facts: { education: ["Test University"] } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("accepts a detailed skills list and trims model settings", async () => {
    vi.stubEnv("GROQ_API_KEY", " test-key \n"); vi.stubEnv("GROQ_MODEL", " openai/gpt-oss-20b\n");
    vi.stubEnv("GEMINI_API_KEY", "");
    const skills = Array.from({ length: 46 }, (_, index) => `Skill ${index + 1}`);
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify({ education: ["Test University"], employers: [], skills, interests: [], targetRoles: [], preferredCity: "" }) } }] }) });
    vi.stubGlobal("fetch", fetchMock);
    const result = await extractProfile("Test University; many explicitly listed skills.");
    expect(result).toMatchObject({ provider: "groq", facts: { skills } });
    const request = fetchMock.mock.calls[0][1];
    expect(JSON.parse(request.body).model).toBe("openai/gpt-oss-20b");
    expect(request.headers.Authorization).toBe("Bearer test-key");
  });
  it("falls back to Gemini when Groq returns invalid facts, then to manual if both fail", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-key"); vi.stubEnv("GROQ_MODEL", "test-model");
    vi.stubEnv("GEMINI_API_KEY", "test-key"); vi.stubEnv("GEMINI_MODEL", "test-model");
    const valid = JSON.stringify({ education: [], employers: [], skills: ["React"], interests: [], targetRoles: [], preferredCity: "" });
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ choices: [{ message: { content: "{}" } }] }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: valid }] } }] }) });
    vi.stubGlobal("fetch", fetchMock);
    expect(await extractProfile("Built with React.")).toMatchObject({ provider: "gemini", facts: { skills: ["React"] } });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    fetchMock.mockReset().mockRejectedValue(new Error("offline"));
    expect(await extractProfile("Built with React.")).toEqual({ facts: null, provider: "manual" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
