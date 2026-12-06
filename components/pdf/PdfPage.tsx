
"use client";

import { useEffect, useRef, useState } from "react";
import type {
  PDFDocumentProxy,
  PDFPageProxy,
} from "pdfjs-dist";

interface PdfPageProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  scale?: number;
}

export default function PdfPage({
  pdf,
  pageNumber,
  scale = 1,
}: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    let renderTask:
      ReturnType<PDFPageProxy["render"]> | undefined;

    async function renderPage() {
      try {
        setLoading(true);
        setError(null);

        const page = await pdf.getPage(pageNumber);

        if (cancelled) return;

        const canvas = canvasRef.current;

        if (!canvas) return;

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Unable to initialize PDF canvas.");
        }

        const viewport = page.getViewport({ scale });

        const pixelRatio = window.devicePixelRatio || 1;

        canvas.width = Math.floor(viewport.width * pixelRatio);
        canvas.height = Math.floor(viewport.height * pixelRatio);

        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;

        context.setTransform(
          pixelRatio,
          0,
          0,
          pixelRatio,
          0,
          0
        );

        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport,
        });

        await renderTask.promise;

        if (!cancelled) {
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to render PDF page."
          );

          setLoading(false);
        }
      }
    }

    renderPage();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdf, pageNumber, scale]);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        justifyContent: "center",
        minHeight: "10rem",
      }}
    >
      {loading && (
        <p>Loading page...</p>
      )}

      {error && (
        <p role="alert">{error}</p>
      )}

      <canvas
        ref={canvasRef}
        style={{
          display: error ? "none" : "block",
          maxWidth: "100%",
          height: "auto",
        }}
      />
    </div>
  );
}
