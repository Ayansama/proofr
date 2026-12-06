import { PDFParse } from "pdf-parse";

export const MAX_PDF = 5 * 1024 * 1024;

export class PdfInputError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function readPdfText(file: File): Promise<string> {
  if (file.size > MAX_PDF) throw new PdfInputError("PDF must be 5 MB or smaller", 413);
  if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) throw new PdfInputError("Choose a PDF file", 400);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new PdfInputError("Invalid PDF", 400);
  let parser: PDFParse | undefined;
  try {
    parser = new PDFParse({ data: bytes });
    const text = (await parser.getText()).text.trim();
    if (text.length < 30) throw new PdfInputError("No readable profile text found. A scanned PDF may need manual entry.", 422);
    return text;
  } catch (error) {
    if (error instanceof PdfInputError) throw error;
    throw new PdfInputError("Could not read this PDF. Paste its text or enter your profile manually.", 422);
  } finally { await parser?.destroy(); }
}
