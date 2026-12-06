
import type { PDFDocumentProxy } from "pdfjs-dist";

export interface PdfPageDimensions {
  width: number;
  height: number;
}

export async function getPdfPageDimensions(
  pdf: PDFDocumentProxy,
  pageNumber: number,
  scale: number = 1
): Promise<PdfPageDimensions> {
  if (
    !Number.isInteger(pageNumber) ||
    pageNumber < 1 ||
    pageNumber > pdf.numPages
  ) {
    throw new Error("Invalid PDF page number.");
  }

  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });

  return {
    width: viewport.width,
    height: viewport.height,
  };
}

export async function extractPdfPageText(
  pdf: PDFDocumentProxy,
  pageNumber: number
): Promise<string> {
  if (
    !Number.isInteger(pageNumber) ||
    pageNumber < 1 ||
    pageNumber > pdf.numPages
  ) {
    throw new Error("Invalid PDF page number.");
  }

  const page = await pdf.getPage(pageNumber);
  const textContent = await page.getTextContent();

  return textContent.items
    .filter(
      (item): item is typeof item & { str: string } =>
        "str" in item
    )
    .map((item) => item.str)
    .join(" ");
}

