import { describe, expect, it } from "vitest";
import { rankFounders, type MatchCandidate } from "./matching";
import type { ProfileFacts } from "./profile";

const profile: ProfileFacts = { education: ["University of Michigan"], employers: [], skills: ["React"], interests: ["Payments"], targetRoles: ["engineering"], preferredCity: "Bengaluru" };
const candidate = (name: string, overrides: Partial<MatchCandidate> = {}): MatchCandidate => ({ slug: name.toLowerCase(), name, sector: "Payments", city: "Bengaluru", description: "React engineering platform", reason: "Software engineering", founderName: `${name} Founder`, founderRole: "Founder", founderBackground: "Studied at University of Michigan", founderSource: "https://example.com/founder", companySource: "https://example.com/company", ...overrides });

describe("founder matching", () => {
  it("awards only evidenced weights", () => {
    const [match] = rankFounders(profile, [candidate("A")]);
    expect(match.score).toBe(100);
    expect(match.reasons).toHaveLength(5);
    const [limited] = rankFounders(profile, [candidate("B", { founderBackground: null, city: null, sector: "Retail", description: "No relevant facts", reason: "No relevant facts" })]);
    expect(limited.score).toBe(0);
    expect(limited.reasons).toEqual([]);
  });
  it("uses stable name ties and changes with profile preferences", () => {
    const rows = [candidate("Zulu", { city: "Mumbai" }), candidate("Alpha")];
    expect(rankFounders(profile, rows)[0].name).toBe("Alpha");
    expect(rankFounders({ ...profile, preferredCity: "Mumbai" }, rows)[0].name).toBe("Zulu");
  });
  it("never awards a weight for terms without meaningful evidence", () => {
    const emptyEvidence = candidate("A", { sector: "", description: "", reason: "", founderBackground: null, city: null });
    const [match] = rankFounders({ ...profile, skills: ["...", "R"], interests: ["..."], targetRoles: ["..."], education: [], preferredCity: "" }, [emptyEvidence]);
    expect(match.score).toBe(0);
    expect(match.reasons).toEqual([]);
    const [singleLetter] = rankFounders({ ...profile, skills: ["R"], interests: [], targetRoles: [], education: [], preferredCity: "" }, [candidate("B", { sector: "", description: "R analytics platform", reason: "", founderBackground: null, city: null })]);
    expect(singleLetter.score).toBe(20);
  });
});
