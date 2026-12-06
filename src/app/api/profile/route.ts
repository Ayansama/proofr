import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { profiles } from "@/db/schema";
import { COOKIE_NAME, findSession } from "@/lib/session";
import { profileFactsSchema } from "@/lib/profile";

async function session() { return findSession((await cookies()).get(COOKIE_NAME)?.value); }

export async function GET() {
  const current = await session();
  if (!current) return Response.json({ error: "Session required" }, { status: 401 });
  const [profile] = await getDb().select().from(profiles).where(eq(profiles.sessionId, current.id));
  return Response.json(profile ? { facts: profile.facts, sourceText: profile.sourceText, updatedAt: profile.updatedAt } : null, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const current = await session();
  if (!current) return Response.json({ error: "Session required" }, { status: 401 });
  const parsed = profileFactsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Review the profile fields" }, { status: 400 });
  await getDb().insert(profiles).values({ sessionId: current.id, facts: parsed.data, updatedAt: new Date() })
    .onConflictDoUpdate({ target: profiles.sessionId, set: { facts: parsed.data, sourceText: null, updatedAt: new Date() } });
  return Response.json({ facts: parsed.data });
}
