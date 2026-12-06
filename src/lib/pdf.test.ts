import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MAX_PDF, readPdfText } from "./pdf";

const file = (bytes: Uint8Array, name = "resume.pdf", type = "application/pdf") => new File([Uint8Array.from(bytes)], name, { type });

describe("PDF profile input", () => {
  it("reads text from a valid PDF", async () => {
    const bytes = readFileSync("test-data/synthetic-resume.pdf");
    expect(await readPdfText(file(bytes))).toContain("Test University");
  });
  it("rejects oversized, disguised, corrupt and scanned PDFs", async () => {
    await expect(readPdfText(file(new Uint8Array(MAX_PDF + 1)))).rejects.toMatchObject({ status: 413 });
    await expect(readPdfText(file(new TextEncoder().encode("not a PDF")))).rejects.toMatchObject({ status: 400 });
    await expect(readPdfText(file(new TextEncoder().encode("%PDF-corrupt")))).rejects.toMatchObject({ status: 422 });
    const blank = new TextEncoder().encode("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF");
    await expect(readPdfText(file(blank))).rejects.toMatchObject({ status: 422 });
  });
});
