
"use client";

import { useEffect, useRef } from "react";
import { Box } from "@mui/material";

import type { PDFDocumentProxy } from "pdfjs-dist";
import type { Highlight, HighlightRect } from "@/lib/db";

interface PdfJsViewerProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  scale: number;
  highlights: Highlight[];
  imageSelectionMode: boolean;
  onTextSelection: (
    selectedText: string,
    pageNumber: number,
    position: HighlightRect[]
  ) => void;
  onImageCapture: (image: Blob, pageNumber: number) => void;
}

interface ViewerInstance {
  currentPageNumber: number;
  currentScaleValue: string;
  setDocument: (pdf: PDFDocumentProxy | null) => void;
}

export default function PdfJsViewer({
  pdf,
  pageNumber,
  scale,
  highlights = [],
  imageSelectionMode,
  onTextSelection,
  onImageCapture,
}: PdfJsViewerProps) {
  const selectionStartRef = useRef<{
    x: number;
    y: number;
    pageElement: HTMLElement;
  } | null>(null);

  const selectionBoxRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  const pdfViewerRef = useRef<ViewerInstance | null>(null);

  const pageNumberRef = useRef(pageNumber);
  const scaleRef = useRef(scale);
  const initializedRef = useRef(false);

  // Keep the latest navigation values available during initialization.
  useEffect(() => {
    pageNumberRef.current = pageNumber;
    scaleRef.current = scale;
  }, [pageNumber, scale]);

  // Detect selected text and identify its source PDF page.
  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const handleSelectionChange = () => {
      const selection = window.getSelection();

      const selectedText = selection?.toString().trim() ?? "";

      if (
        !selectedText ||
        !selection ||
        selection.rangeCount === 0 ||
        !selection.anchorNode
      ) {
        return;
      }

      const anchorElement =
        selection.anchorNode instanceof Element
          ? selection.anchorNode
          : selection.anchorNode.parentElement;

      const pageElement = anchorElement?.closest(".page");

      if (!pageElement || !container.contains(pageElement)) {
        return;
      }

      const selectedPageNumber = Number(
        pageElement.getAttribute("data-page-number")
      );

      if (!selectedPageNumber) return;

      const canvasWrapper = pageElement.querySelector<HTMLElement>(
        ".canvasWrapper"
      );

      if (!canvasWrapper) return;

      const pageBounds = canvasWrapper.getBoundingClientRect();
      const range = selection.getRangeAt(0);
      const selectionRects = Array.from(range.getClientRects());

      const position = selectionRects
        .filter((rect) => {
          return (
            rect.width > 0 &&
            rect.height > 0 &&
            rect.right > pageBounds.left &&
            rect.left < pageBounds.right &&
            rect.bottom > pageBounds.top &&
            rect.top < pageBounds.bottom
          );
        })
        .map((rect) => {
          const left = Math.max(rect.left, pageBounds.left);
          const top = Math.max(rect.top, pageBounds.top);
          const right = Math.min(rect.right, pageBounds.right);
          const bottom = Math.min(rect.bottom, pageBounds.bottom);

          return {
            x: (left - pageBounds.left) / pageBounds.width,
            y: (top - pageBounds.top) / pageBounds.height,
            width: (right - left) / pageBounds.width,
            height: (bottom - top) / pageBounds.height,
          };
        });

      if (position.length === 0) return;

      onTextSelection(
        selectedText,
        selectedPageNumber,
        position
      );
    };

    document.addEventListener(
      "selectionchange",
      handleSelectionChange
    );

    return () => {
      document.removeEventListener(
        "selectionchange",
        handleSelectionChange
      );
    };
  }, [onTextSelection]);

  // Initialize the official PDF.js viewer.
  useEffect(() => {
    let cancelled = false;
    let cleanupViewer: (() => void) | undefined;

    async function initializeViewer() {
      try {
        const container = containerRef.current;
        const viewerElement = viewerRef.current;

        if (!container || !viewerElement) return;

        const {
          EventBus,
          PDFLinkService,
          PDFSinglePageViewer,
        } = await import("pdfjs-dist/web/pdf_viewer.mjs");

        if (cancelled) return;

        const eventBus = new EventBus();

        const linkService = new PDFLinkService({
          eventBus,
        });

        const instance = new PDFSinglePageViewer({
          container,
          viewer: viewerElement,
          eventBus,
          linkService,
        });

        pdfViewerRef.current = instance as ViewerInstance;

        linkService.setViewer(instance);

        // Wait until PDF.js initializes its page views.
        const handlePagesInit = () => {
          if (cancelled) return;

          initializedRef.current = true;

          instance.currentScaleValue = String(
            scaleRef.current
          );

          instance.currentPageNumber =
            pageNumberRef.current;
        };

        eventBus.on("pagesinit", handlePagesInit);

        instance.setDocument(pdf);
        linkService.setDocument(pdf);

        cleanupViewer = () => {
          eventBus.off("pagesinit", handlePagesInit);

          instance.setDocument(null);
          linkService.setDocument(null);

          initializedRef.current = false;
          pdfViewerRef.current = null;
        };
      } catch (error) {
        console.error(
          "Failed to initialize PDF.js viewer:",
          error
        );
      }
    }

    initializeViewer();

    return () => {
      cancelled = true;
      cleanupViewer?.();
    };
  }, [pdf]);

  // Render saved highlights over the PDF page.
  useEffect(() => {
    const viewerElement = viewerRef.current;

    if (!viewerElement) return;

    const renderHighlights = (
      pageElement: HTMLElement,
      forceUpdate = false
    ) => {
      const canvasWrapper = pageElement.querySelector<HTMLElement>(
        ".canvasWrapper"
      );

      if (!canvasWrapper) return;

      if (getComputedStyle(canvasWrapper).position === "static") {
        canvasWrapper.style.position = "relative";
      }

      let overlay = canvasWrapper.querySelector<HTMLElement>(
        ".saved-highlight-overlay"
      );

      if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "saved-highlight-overlay";

        Object.assign(overlay.style, {
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: "1",
        });

        canvasWrapper.appendChild(overlay);
      } else if (!forceUpdate) {
        return;
      }

      overlay.replaceChildren();

      (highlights ?? []).forEach((highlight) => {
        if (!highlight.position?.length) return;

        highlight.position.forEach((rect) => {
          const mark = document.createElement("div");

          Object.assign(mark.style, {
            position: "absolute",
            left: `${rect.x * 100}%`,
            top: `${rect.y * 100}%`,
            width: `${rect.width * 100}%`,
            height: `${rect.height * 100}%`,
            backgroundColor: highlight.color,
            opacity: "0.4",
            borderRadius: "2px",
          });

          overlay?.appendChild(mark);
        });
      });
    };

    const findPage = () => {
      const pageElement = viewerElement.querySelector<HTMLElement>(
        `.page[data-page-number="${pageNumber}"]`
      );

      if (pageElement) {
        renderHighlights(pageElement, true);
      }
    };

    findPage();

    const observer = new MutationObserver(() => {
      const pageElement = viewerElement.querySelector<HTMLElement>(
        `.page[data-page-number="${pageNumber}"]`
      );

      if (pageElement) {
        renderHighlights(pageElement);
      }
    });

    observer.observe(viewerElement, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [highlights, pageNumber, scale]);

  // Handle rectangular image selection.
  useEffect(() => {
    const viewerElement = viewerRef.current;

    if (!viewerElement) return;

    if (!imageSelectionMode) {
      selectionStartRef.current = null;

      if (selectionBoxRef.current) {
        selectionBoxRef.current.remove();
        selectionBoxRef.current = null;
      }

      return;
    }

    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const pageElement = target.closest<HTMLElement>(".page");

      if (!pageElement || !viewerElement.contains(pageElement)) {
        return;
      }

      const canvasWrapper =
        pageElement.querySelector<HTMLElement>(".canvasWrapper");

      if (!canvasWrapper) return;

      const bounds = canvasWrapper.getBoundingClientRect();

      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;

      selectionStartRef.current = {
        x,
        y,
        pageElement,
      };

      if (!selectionBoxRef.current) {
        const box = document.createElement("div");

        Object.assign(box.style, {
          position: "absolute",
          border: "2px dashed #1976d2",
          backgroundColor: "rgba(25, 118, 210, 0.15)",
          pointerEvents: "none",
          zIndex: "10",
        });

        canvasWrapper.appendChild(box);
        selectionBoxRef.current = box;
      }

      Object.assign(selectionBoxRef.current.style, {
        left: `${x}px`,
        top: `${y}px`,
        width: "0px",
        height: "0px",
      });

      event.preventDefault();
    };

    const handleMouseMove = (event: MouseEvent) => {
      const start = selectionStartRef.current;

      if (!start || !selectionBoxRef.current) return;

      const canvasWrapper =
        start.pageElement.querySelector<HTMLElement>(".canvasWrapper");

      if (!canvasWrapper) return;

      const bounds = canvasWrapper.getBoundingClientRect();

      const currentX = Math.max(
        0,
        Math.min(bounds.width, event.clientX - bounds.left)
      );

      const currentY = Math.max(
        0,
        Math.min(bounds.height, event.clientY - bounds.top)
      );

      Object.assign(selectionBoxRef.current.style, {
        left: `${Math.min(start.x, currentX)}px`,
        top: `${Math.min(start.y, currentY)}px`,
        width: `${Math.abs(currentX - start.x)}px`,
        height: `${Math.abs(currentY - start.y)}px`,
      });
    };

    const handleMouseUp = (event: MouseEvent) => {
      const start = selectionStartRef.current;
      const selectionBox = selectionBoxRef.current;

      if (!start || !selectionBox) return;

      const canvasWrapper =
        start.pageElement.querySelector<HTMLElement>(".canvasWrapper");

      const sourceCanvas =
        canvasWrapper?.querySelector<HTMLCanvasElement>("canvas");

      if (!canvasWrapper || !sourceCanvas) {
        selectionStartRef.current = null;
        return;
      }

      const bounds = canvasWrapper.getBoundingClientRect();

      const endX = Math.max(
        0,
        Math.min(bounds.width, event.clientX - bounds.left)
      );

      const endY = Math.max(
        0,
        Math.min(bounds.height, event.clientY - bounds.top)
      );

      const left = Math.min(start.x, endX);
      const top = Math.min(start.y, endY);
      const width = Math.abs(endX - start.x);
      const height = Math.abs(endY - start.y);

      selectionStartRef.current = null;
      selectionBox.remove();
      selectionBoxRef.current = null;

      if (width < 5 || height < 5) return;

      const scaleX = sourceCanvas.width / bounds.width;
      const scaleY = sourceCanvas.height / bounds.height;

      const cropCanvas = document.createElement("canvas");

      cropCanvas.width = Math.round(width * scaleX);
      cropCanvas.height = Math.round(height * scaleY);

      const context = cropCanvas.getContext("2d");

      if (!context) return;

      context.drawImage(
        sourceCanvas,
        Math.round(left * scaleX),
        Math.round(top * scaleY),
        cropCanvas.width,
        cropCanvas.height,
        0,
        0,
        cropCanvas.width,
        cropCanvas.height
      );

      const pageNumber = Number(
        start.pageElement.dataset.pageNumber
      );

      cropCanvas.toBlob((blob) => {
        if (!blob || !pageNumber) return;

        onImageCapture(blob, pageNumber);
      }, "image/png");
    };

    viewerElement.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      viewerElement.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);

      selectionStartRef.current = null;
      selectionBoxRef.current?.remove();
      selectionBoxRef.current = null;
    };
  }, [imageSelectionMode, onImageCapture]);

  // Handle page navigation and zoom changes.
  useEffect(() => {
    const viewer = pdfViewerRef.current;

    if (!viewer || !initializedRef.current) return;

    viewer.currentPageNumber = pageNumber;
    viewer.currentScaleValue = String(scale);
  }, [pageNumber, scale]);

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Box
        ref={containerRef}
        sx={{
          position: "absolute",
          inset: 0,
          overflow: "auto",
        }}
      >
        <Box
          ref={viewerRef}
          className="pdfViewer"
          sx={{
            width: "100%",
          }}
        />
      </Box>
    </Box>
  );
}
