import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { profiles } from "@/db/schema";
import { listDirectory } from "@/lib/directory";
import { rankFounders } from "@/lib/matching";
import { profileFactsSchema } from "@/lib/profile";
import { COOKIE_NAME, findSession } from "@/lib/session";

export async function GET() {
  const current = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!current) return Response.json({ error: "Session required" }, { status: 401 });
  const [profile] = await getDb().select().from(profiles).where(eq(profiles.sessionId, current.id));
  const parsed = profileFactsSchema.safeParse(profile?.facts);
  if (!parsed.success) return Response.json({ results: [], profileRequired: true });
  const facts = parsed.data;
  return Response.json({ results: rankFounders(facts, await listDirectory()), profileRequired: false }, { headers: { "Cache-Control": "no-store" } });
}
