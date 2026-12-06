
import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
} from "pdfjs-dist";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export async function loadPdf(
  file: Blob
): Promise<PDFDocumentProxy> {
  try {
    const arrayBuffer = await file.arrayBuffer();

    const pdf = await getDocument({
      data: new Uint8Array(arrayBuffer),
    }).promise;

    return pdf;
  } catch (error) {
    console.error("Failed to load PDF:", error);

    throw new Error(
      "Unable to open this PDF. The file may be damaged or unsupported."
    );
  }
}

export async function getPdfPageCount(
  file: Blob
): Promise<number> {
  const pdf = await loadPdf(file);

  return pdf.numPages;
}

export async function getPdfMetadata(file: Blob) {
  const pdf = await loadPdf(file);
  const metadata = await pdf.getMetadata();

  const info = metadata.info as {
    Title?: string;
    Author?: string;
    Subject?: string;
    Creator?: string;
  };

  return {
    pageCount: pdf.numPages,
    title: info.Title ?? null,
    author: info.Author ?? null,
    subject: info.Subject ?? null,
    creator: info.Creator ?? null,
  };
}
