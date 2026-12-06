import { cookies } from "next/headers";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { companies, drafts, founders } from "@/db/schema";
import { COOKIE_NAME, findSession } from "@/lib/session";
import { presentDraft } from "@/lib/draft-store";

export async function GET() {
  const session = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!session) return Response.json({ error: "Session required" }, { status: 401 });
  const rows = await getDb().select({ draft: drafts, slug: companies.slug, company: companies.name, founder: founders.name }).from(drafts).innerJoin(founders, eq(drafts.founderId, founders.id)).innerJoin(companies, eq(founders.companyId, companies.id)).where(eq(drafts.sessionId, session.id)).orderBy(desc(drafts.updatedAt));
  return Response.json({ drafts: await Promise.all(rows.map((row) => presentDraft(row, session.id))) }, { headers: { "Cache-Control": "no-store" } });
}
