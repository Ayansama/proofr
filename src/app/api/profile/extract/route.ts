import { cookies } from "next/headers";
import { getDb } from "@/db/client";
import { profiles } from "@/db/schema";
import { extractProfile } from "@/lib/profile";
import { COOKIE_NAME, findSession } from "@/lib/session";
const MAX_PDF = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const current = await findSession((await cookies()).get(COOKIE_NAME)?.value);
  if (!current) return Response.json({ error: "Session required" }, { status: 401 });
  const contentLength = Number(request.headers.get("content-length"));
  if (contentLength > MAX_PDF + 65536) return Response.json({ error: "PDF must be 5 MB or smaller" }, { status: 413 });
  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Invalid form" }, { status: 400 });
  const file = form.get("resume");
  let text = String(form.get("text") ?? "").trim();
  if (file instanceof File && file.size) {
    try {
      const { readPdfText } = await import("@/lib/pdf");
      text = await readPdfText(file);
    }
    catch (error) {
      if (error instanceof Error && "status" in error && typeof error.status === "number") return Response.json({ error: error.message }, { status: error.status });
      console.error("PDF extraction unavailable", error instanceof Error ? error.name : "unknown");
      return Response.json({ error: "PDF processing is unavailable. Paste your text or try again later." }, { status: 503 });
    }
  }
  if (!text || text.length > 30000) return Response.json({ error: "Add profile text up to 30,000 characters" }, { status: 400 });
  if (text.length < 30) return Response.json({ error: "No readable profile text found. A scanned PDF may need manual entry." }, { status: 422 });
  const result = await extractProfile(text);
  await getDb().insert(profiles).values({ sessionId: current.id, sourceText: text })
    .onConflictDoUpdate({ target: profiles.sessionId, set: { sourceText: text, updatedAt: new Date() } });
  return Response.json({ ...result, sourceText: text });
}
