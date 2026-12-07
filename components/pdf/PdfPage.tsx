"use client";

import { useEffect, useRef, useState } from "react";
import {
  TextLayer,
  type PDFDocumentProxy,
  type PDFPageProxy,
} from "pdfjs-dist";
import styles from "./PdfPage.module.css";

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
  const textLayerRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    let renderTask:
      ReturnType<PDFPageProxy["render"]> | undefined;

    let textLayer: TextLayer | undefined;

    async function renderPage() {
      try {
        setLoading(true);
        setError(null);

        const canvas = canvasRef.current;
        const textLayerDiv = textLayerRef.current;

        if (!canvas || !textLayerDiv) return;

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Unable to initialize PDF canvas.");
        }

        const page = await pdf.getPage(pageNumber);

        if (cancelled) return;

        const viewport = page.getViewport({ scale });
        textLayerDiv.style.width = `${viewport.width}px`;
textLayerDiv.style.height = `${viewport.height}px`;

textLayerDiv.style.setProperty(
  "--total-scale-factor",
  String(scale)
);

textLayerDiv.style.setProperty(
  "--scale-factor",
  String(scale)
);
        const pixelRatio = window.devicePixelRatio || 1;

        const width = Math.floor(viewport.width);
        const height = Math.floor(viewport.height);

        // Configure canvas dimensions.
        canvas.width = Math.floor(viewport.width * pixelRatio);
        canvas.height = Math.floor(viewport.height * pixelRatio);

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        context.setTransform(
          pixelRatio,
          0,
          0,
          pixelRatio,
          0,
          0
        );

        // Configure the text layer to match the canvas viewport.
        textLayerDiv.replaceChildren();
        textLayerDiv.style.width = `${width}px`;
        textLayerDiv.style.height = `${height}px`;
        textLayerDiv.style.setProperty(
          "--total-scale-factor",
          String(scale)
        );

        // Render the PDF canvas.
        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport,
        });

        // Retrieve selectable text.
        const textContent = await page.getTextContent();

        if (cancelled) return;

        // Render selectable text over the canvas.
        textLayer = new TextLayer({
          textContentSource: textContent,
          container: textLayerDiv,
          viewport,
        });

        await Promise.all([
          renderTask.promise,
          textLayer.render(),
        ]);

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
      textLayer?.cancel();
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
      {loading && <p>Loading page...</p>}

      {error && (
        <p role="alert">{error}</p>
      )}

      <div
        style={{
          position: "relative",
          display: "inline-block",
          width: "fit-content",
          height: "fit-content",
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            display: error ? "none" : "block",
            maxWidth: "100%",
            height: "auto",
          }}
        />

        <div
          ref={textLayerRef}
          className={styles.textLayer}
          style={{
            display: error ? "none" : "block",
          }}
        />
      </div>
    </div>
  );
}
