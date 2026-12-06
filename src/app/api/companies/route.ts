import { NextResponse } from "next/server";
import { filterDirectory, listDirectory } from "@/lib/directory";
import { z } from "zod";

const filtersSchema = z.object({ q: z.string().max(120).optional(), sector: z.string().max(160).optional(), city: z.string().max(100).optional() });

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = filtersSchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid search filters" }, { status: 400 });
  try {
    const all = await listDirectory();
    const results = filterDirectory(all, parsed.data);
    return NextResponse.json({ results, total: results.length, sectors: [...new Set(all.map((r) => r.sector))].sort(), cities: [...new Set(all.map((r) => r.city).filter(Boolean))].sort() }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Directory unavailable" }, { status: 503 }); }
}
