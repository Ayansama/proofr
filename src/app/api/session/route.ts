import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  COOKIE_NAME,
  SESSION_DAYS,
  createSession,
  deleteSession,
  findSession,
} from "@/lib/session";

export async function GET() {
  try {
    const jar = await cookies();
    const existing = await findSession(jar.get(COOKIE_NAME)?.value);
    if (existing)
      return NextResponse.json(
        { sessionId: existing.id, expiresAt: existing.expiresAt },
        { headers: { "Cache-Control": "no-store" } },
      );
    const created = await createSession();
    const response = NextResponse.json(
      { sessionId: created.id, expiresAt: created.expiresAt },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(COOKIE_NAME, created.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DAYS * 86400,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Workspace unavailable" },
      { status: 503 },
    );
  }
}
export async function DELETE() {
  try {
    const jar = await cookies();
    await deleteSession(jar.get(COOKIE_NAME)?.value);
    const response = NextResponse.json({ ok: true });
    response.cookies.delete(COOKIE_NAME);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Could not reset workspace" },
      { status: 503 },
    );
  }
}
