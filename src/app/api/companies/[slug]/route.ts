import { NextResponse } from "next/server";
import { getCompany } from "@/lib/directory";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return NextResponse.json({ error: "Invalid company" }, { status: 400 });
  try {
    const company = await getCompany(slug);
    return company ? NextResponse.json(company, { headers: { "Cache-Control": "no-store" } }) : NextResponse.json({ error: "Company not found" }, { status: 404 });
  } catch { return NextResponse.json({ error: "Directory unavailable" }, { status: 503 }); }
}
