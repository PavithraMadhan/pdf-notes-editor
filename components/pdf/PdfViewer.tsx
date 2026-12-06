
"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Typography,
} from "@mui/material";

import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
} from "@mui/icons-material";

import type { PDFDocumentProxy } from "pdfjs-dist";

import { getDocumentById } from "@/lib/storage/documentStorage";
import { loadPdf } from "@/lib/pdf/pdfLoader";

import PdfPage from "./PdfPage";

interface PdfViewerProps {
  documentId: string;
}

export default function PdfViewer({
  documentId,
}: PdfViewerProps) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [scale, setScale] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function initializeViewer() {
      try {
        setLoading(true);
        setError(null);
        setPdf(null);
        setPageNumber(1);

        const document = await getDocumentById(documentId);

        if (!document) {
          throw new Error("Document not found.");
        }

        const loadedPdf = await loadPdf(document.file);

        if (cancelled) return;

        setPdf(loadedPdf);
        setPageCount(loadedPdf.numPages);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to open PDF."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    initializeViewer();

    return () => {
      cancelled = true;
    };
  }, [documentId]);

  const goToPreviousPage = () => {
    setPageNumber((current) => Math.max(1, current - 1));
  };

  const goToNextPage = () => {
    setPageNumber((current) =>
      Math.min(pageCount, current + 1)
    );
  };

  const zoomIn = () => {
    setScale((current) => Math.min(2.5, current + 0.2));
  };

  const zoomOut = () => {
    setScale((current) => Math.max(0.5, current - 0.2));
  };

  if (loading) {
    return (
      <Box sx={{ p: "2rem", textAlign: "center" }}>
        <Typography>Loading PDF...</Typography>
      </Box>
    );
  }

  if (error || !pdf) {
    return (
      <Box sx={{ p: "2rem", textAlign: "center" }}>
        <Typography color="error">
          {error ?? "Unable to display PDF."}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
      }}
    >
      {/* Viewer toolbar */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          p: "0.75rem",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        {/* Page navigation */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <IconButton
            onClick={goToPreviousPage}
            disabled={pageNumber <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </IconButton>

          <Typography variant="body2">
            {pageNumber} / {pageCount}
          </Typography>

          <IconButton
            onClick={goToNextPage}
            disabled={pageNumber >= pageCount}
            aria-label="Next page"
          >
            <ChevronRight />
          </IconButton>
        </Box>

        {/* Zoom controls */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <IconButton
            onClick={zoomOut}
            disabled={scale <= 0.5}
            aria-label="Zoom out"
          >
            <ZoomOut />
          </IconButton>

          <Typography variant="body2">
            {Math.round(scale * 100)}%
          </Typography>

          <IconButton
            onClick={zoomIn}
            disabled={scale >= 2.5}
            aria-label="Zoom in"
          >
            <ZoomIn />
          </IconButton>
        </Box>
      </Box>

      {/* PDF page */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: "auto",
          p: "1.5rem",
          bgcolor: "grey.100",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
        }}
      >
        <PdfPage
          pdf={pdf}
          pageNumber={pageNumber}
          scale={scale}
        />
      </Box>
    </Box>
  );
}
