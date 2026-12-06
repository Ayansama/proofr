import { z } from "zod";

const httpsUrl = z.url().refine((value) => value.startsWith("https://"), "Use an HTTPS source URL");
export const startupRow = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2),
  website: httpsUrl,
  sector: z.string().trim().min(2),
  city: z.string().trim().min(2).nullable(),
  description: z.string().trim().min(20),
  reason: z.string().trim().min(20),
  founderName: z.string().trim().min(2),
  founderRole: z.string().trim().min(2),
  founderBackground: z.string().trim().min(20).nullable().optional().default(null),
  founderSource: httpsUrl,
  companySource: httpsUrl,
  checkedAt: z.iso.date(),
  email: z.email().nullable(),
  emailSource: httpsUrl.nullable(),
  emailStatus: z.enum(["not_found", "public_unverified", "domain_checked", "confirmed"]),
}).superRefine((row, ctx) => {
  if (row.email && !row.emailSource) ctx.addIssue({ code: "custom", path: ["emailSource"], message: "Email requires provenance" });
  if (!row.email && row.emailStatus !== "not_found") ctx.addIssue({ code: "custom", path: ["emailStatus"], message: "Missing email must be not_found" });
});

export function validateStartups(input) {
  const rows = z.array(startupRow).min(50).parse(input);
  const slugs = new Set(rows.map((row) => row.slug));
  if (slugs.size !== rows.length) throw new Error("Duplicate startup slug");
  return rows;
}
