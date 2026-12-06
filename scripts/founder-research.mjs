import { readFile } from "node:fs/promises";
import { z } from "zod";

const httpsUrl = z.url().refine((value) => value.startsWith("https://"), "Use an HTTPS source URL");

export const founderResearchRow = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  founderName: z.string().trim().min(2),
  founderIdentityVerified: z.boolean(),
  currentAssociation: z.enum(["current", "former", "unclear"]),
  founderRole: z.string().trim().min(2).nullable(),
  founderBackground: z.string().trim().min(20).nullable(),
  founderSource: httpsUrl.nullable(),
  roleSource: httpsUrl.nullable().default(null),
  backgroundSources: z.array(httpsUrl).default([]),
  checkedAt: z.iso.date(),
  email: z.email().nullable(),
  emailSource: httpsUrl.nullable(),
  emailStatus: z.enum(["not_found", "public_unverified", "domain_checked", "confirmed"]),
  reviewNotes: z.string().default(""),
}).superRefine((row, ctx) => {
  if (row.founderIdentityVerified && !row.founderSource) {
    ctx.addIssue({ code: "custom", path: ["founderSource"], message: "Verified identity requires a source" });
  }
  if (row.founderRole && !row.roleSource && row.currentAssociation === "current") {
    ctx.addIssue({ code: "custom", path: ["roleSource"], message: "A current role requires a role source" });
  }
  if (row.email && !row.emailSource) {
    ctx.addIssue({ code: "custom", path: ["emailSource"], message: "An email requires a direct source URL" });
  }
  if (!row.email && row.emailStatus !== "not_found") {
    ctx.addIssue({ code: "custom", path: ["emailStatus"], message: "Missing email must be marked not_found" });
  }
  if (row.email && row.emailStatus === "not_found") {
    ctx.addIssue({ code: "custom", path: ["emailStatus"], message: "A supplied email cannot be marked not_found" });
  }
});

export async function readResearchFile(filePath) {
  const input = JSON.parse(await readFile(filePath, "utf8"));
  return z.array(founderResearchRow).min(1).parse(input);
}

export function validateResearchRows(rows, existingRows, { allowNew = false } = {}) {
  const parsed = z.array(founderResearchRow).min(1).parse(rows);
  const seen = new Set();
  const existing = new Map(existingRows.map((row) => [row.slug, row]));
  for (const row of parsed) {
    if (seen.has(row.slug)) throw new Error(`Duplicate research slug: ${row.slug}`);
    seen.add(row.slug);
    const current = existing.get(row.slug);
    if (!current && !allowNew) throw new Error(`Unknown company slug: ${row.slug}`);
    if (current && current.founderName !== row.founderName) {
      throw new Error(`Founder identity differs for ${row.slug}; review the correction manually before importing`);
    }
  }
  return parsed;
}
