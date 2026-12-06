import { describe, expect, it } from "vitest";
import { founderResearchRow, validateResearchRows } from "./founder-research.mjs";

const existing = [{ slug: "alpha", founderName: "Asha Rao" }];
const valid = {
  slug: "alpha", founderName: "Asha Rao", founderIdentityVerified: true, currentAssociation: "current",
  founderRole: "Founder and CEO", founderBackground: "Asha founded the company after working in software and product roles.",
  founderSource: "https://example.com/founder", roleSource: "https://example.com/team", backgroundSources: [],
  checkedAt: "2026-12-06", email: null, emailSource: null, emailStatus: "not_found", reviewNotes: "",
};

describe("founder research intake", () => {
  it("accepts a sourced update for an existing founder", () => expect(validateResearchRows([valid], existing)).toHaveLength(1));
  it("rejects identity changes instead of silently overwriting them", () => expect(() => validateResearchRows([{ ...valid, founderName: "Different Person" }], existing)).toThrow("identity differs"));
  it("requires provenance for an email", () => expect(() => founderResearchRow.parse({ ...valid, email: "asha@example.com" })).toThrow("emailSource"));
  it("rejects guessed HTTP sources", () => expect(() => founderResearchRow.parse({ ...valid, founderSource: "http://example.com/founder" })).toThrow());
});
