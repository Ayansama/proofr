import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { validateStartups } from "./startup-data.mjs";

const rows = JSON.parse(await readFile(new URL("../data/startups.json", import.meta.url), "utf8"));
describe("startup import", () => {
  it("has 50 distinct sourced companies and founders", () => {
    const parsed = validateStartups(rows);
    expect(parsed).toHaveLength(50);
    expect(new Set(parsed.map((row) => row.slug)).size).toBe(50);
    expect(parsed.every((row) => row.founderSource.startsWith("https://"))).toBe(true);
  });
  it("rejects duplicate slugs", () => expect(() => validateStartups([...rows, rows[0]])).toThrow("Duplicate startup slug"));
  it("rejects an email without provenance", () => {
    const changed = structuredClone(rows);
    changed[0].email = "person@example.com";
    changed[0].emailStatus = "public_unverified";
    expect(() => validateStartups(changed)).toThrow();
  });
  it("keeps sourced email status separate from mailbox verification", () => {
    const parsed = validateStartups(rows);
    const published = parsed.filter((row) => row.email);
    expect(published.length).toBeGreaterThan(0);
    expect(published.every((row) => row.emailSource && row.emailStatus === "public_unverified")).toBe(true);
  });
});
