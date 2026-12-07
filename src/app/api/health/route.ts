import { NextResponse } from "next/server";
import { getPool } from "@/db/client";

function safeErrorCode(error: unknown): string {
  if (!process.env.DATABASE_URL) return "DATABASE_URL_MISSING";
  if (typeof error !== "object" || error === null) return "UNKNOWN";
  const code = "code" in error ? error.code : undefined;
  return typeof code === "string" && /^[A-Za-z0-9_]{1,40}$/.test(code)
    ? code
    : "UNKNOWN";
}

export async function GET() {
  try {
    await getPool().query("select 1");
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Database health check failed", { code: safeErrorCode(error) });
    return NextResponse.json({ status: "unavailable" }, { status: 503 });
  }
}
