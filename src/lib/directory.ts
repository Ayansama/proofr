import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { companies, founders } from "@/db/schema";

export function filterDirectory<T extends { name: string; sector: string; city: string | null; founderName: string }>(rows: T[], filters: { q?: string; sector?: string; city?: string }) {
  const q = filters.q?.trim().toLocaleLowerCase() ?? "";
  return rows.filter((row) =>
    (!q || [row.name, row.sector, row.city ?? "", row.founderName].some((value) => value.toLocaleLowerCase().includes(q))) &&
    (!filters.sector || row.sector === filters.sector) &&
    (!filters.city || row.city === filters.city),
  );
}

export async function listDirectory() {
  return getDb().select({
    slug: companies.slug, name: companies.name, website: companies.website,
    sector: companies.sector, city: companies.city, description: companies.description,
    reason: companies.reason, companySource: companies.sourceUrl, checkedAt: companies.checkedAt,
    founderName: founders.name, founderRole: founders.role, founderBackground: founders.background, founderSource: founders.sourceUrl,
    emailStatus: founders.emailStatus,
  }).from(companies).innerJoin(founders, eq(founders.companyId, companies.id)).orderBy(asc(companies.name));
}

export async function getCompany(slug: string) {
  const rows = await getDb().select({
    slug: companies.slug, name: companies.name, website: companies.website,
    sector: companies.sector, city: companies.city, description: companies.description,
    reason: companies.reason, companySource: companies.sourceUrl, checkedAt: companies.checkedAt,
    founderName: founders.name, founderRole: founders.role, founderBackground: founders.background, founderSource: founders.sourceUrl,
    emailStatus: founders.emailStatus,
    email: founders.email, emailSource: founders.emailSourceUrl,
  }).from(companies).innerJoin(founders, eq(founders.companyId, companies.id)).where(eq(companies.slug, slug)).limit(1);
  return rows[0] ?? null;
}
