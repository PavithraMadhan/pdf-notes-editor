
"use client";

import { useCallback, useEffect, useState } from "react";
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
  HighlightAltOutlined,
  CropFree,
} from "@mui/icons-material";

import type { PDFDocumentProxy } from "pdfjs-dist";

import { getDocumentById } from "@/lib/storage/documentStorage";
import { loadPdf } from "@/lib/pdf/pdfLoader";
import { useHighlights } from "@/hooks/useHighlights";

import PdfJsViewer from "./PdfJsViewer";
import type { HighlightRect } from "@/lib/db";
import { useImageSnippets } from "@/hooks/useImageSnippets";

interface PdfViewerProps {
  documentId: string;
}

export default function PdfViewer({
  documentId,
}: PdfViewerProps) {
  const [documentName, setDocumentName] = useState("");
  const [imageSelectionMode, setImageSelectionMode] =
    useState(false);
  const [selectedPosition, setSelectedPosition] =
    useState<HighlightRect[]>([]);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [workspaceId, setWorkspaceId] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [scale, setScale] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedText, setSelectedText] = useState("");
  const [selectedPageNumber, setSelectedPageNumber] =
    useState<number | null>(null);

  const [selectedColor, setSelectedColor] = useState("#FDE68A");
  const [savingHighlight, setSavingHighlight] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const { create: createImageSnippet } = useImageSnippets(workspaceId);

  const handleImageCapture = useCallback(
    async (image: Blob, selectedPageNumber: number) => {
      if (!workspaceId || !documentName) return;

      try {
        await createImageSnippet(
          documentId,
          documentName,
          selectedPageNumber,
          image
        );

        setImageSelectionMode(false);
      } catch (error) {
        console.error("Failed to save image snippet:", error);
      }
    },
    [workspaceId, documentId, documentName, createImageSnippet]
  );

  const {
    create: createHighlight,
    highlights,
    colors,
    error: highlightError,
  } = useHighlights(workspaceId);

  useEffect(() => {
    let cancelled = false;

    async function initializeViewer() {
      try {
        setLoading(true);
        setError(null);
        setPdf(null);
        setWorkspaceId("");
        setPageNumber(1);
        setSelectedText("");
        setSelectedPageNumber(null);
        setSaveMessage(null);

        const document = await getDocumentById(documentId);

        if (!document) {
          throw new Error("Document not found.");
        }

        setDocumentName(document.name);

        const loadedPdf = await loadPdf(document.file);

        if (cancelled) return;

        setWorkspaceId(document.workspaceId);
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

  const handleTextSelection = useCallback(
    (
      text: string,
      selectedPage: number,
      position: HighlightRect[]
    ) => {
      setSelectedText(text);
      setSelectedPageNumber(selectedPage);
      setSelectedPosition(position);
      setSaveMessage(null);
    },
    []
  );

  const handleSaveHighlight = async () => {
    if (!selectedText.trim() || selectedPageNumber === null) {
      return;
    }

    try {
      setSavingHighlight(true);
      setSaveMessage(null);
      console.log("Saving highlight:", {
        selectedText,
        selectedPageNumber,
        selectedPosition,
      });
      await createHighlight(
        documentId,
        selectedPageNumber,
        selectedText,
        selectedColor,
        "",
        selectedPosition
      );

      setSaveMessage("Highlight saved successfully.");
    } catch (err) {
      setSaveMessage(
        err instanceof Error
          ? err.message
          : "Unable to save highlight."
      );
    } finally {
      setSavingHighlight(false);
    }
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
        <Typography sx={{ color: "error.main" }}>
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
        <Button
          size="small"
          variant={imageSelectionMode ? "contained" : "outlined"}
          startIcon={<CropFree />}
          onClick={() =>
            setImageSelectionMode((current) => !current)
          }
        >
          {imageSelectionMode ? "Cancel selection" : "Capture image"}
        </Button>
      </Box>

      {/* PDF viewer */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          p: "1rem",
          bgcolor: "grey.100",
        }}
      >
        <PdfJsViewer
          pdf={pdf}
          pageNumber={pageNumber}
          scale={scale}
          onTextSelection={handleTextSelection}
          imageSelectionMode={imageSelectionMode}
          onImageCapture={handleImageCapture}
          highlights={highlights.filter(
            (highlight) =>
              highlight.documentId === documentId &&
              highlight.pageNumber === pageNumber
          )}
        />
      </Box>

      {/* Selected text and highlight controls */}
      {selectedText && (
        <Box
          sx={{
            p: "0.75rem 1rem",
            borderTop: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: "text.secondary" }}
          >
            Selected text · Page {selectedPageNumber}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              mt: "0.25rem",
              maxHeight: "5rem",
              overflowY: "auto",
              whiteSpace: "pre-wrap",
            }}
          >
            {selectedText}
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.5rem",
              mt: "0.75rem",
            }}
          >
            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              Highlight color:
            </Typography>

            {colors.map((color) => (
              <IconButton
                key={color}
                onClick={() => setSelectedColor(color)}
                aria-label={`Select highlight color ${color}`}
                aria-pressed={selectedColor === color}
                sx={{
                  width: "1.75rem",
                  height: "1.75rem",
                  bgcolor: color,
                  border: selectedColor === color
                    ? "2px solid"
                    : "1px solid",
                  borderColor: selectedColor === color
                    ? "text.primary"
                    : "divider",
                  "&:hover": {
                    bgcolor: color,
                    opacity: 0.8,
                  },
                }}
              />
            ))}

            <Button
              size="small"
              variant="contained"
              startIcon={<HighlightAltOutlined />}
              onClick={handleSaveHighlight}
              disabled={
                savingHighlight ||
                !workspaceId ||
                selectedPageNumber === null
              }
              sx={{ ml: "auto" }}
            >
              {savingHighlight ? "Saving..." : "Save highlight"}
            </Button>
          </Box>

          {(saveMessage || highlightError) && (
            <Typography
              variant="caption"
              sx={{
                display: "block",
                mt: "0.5rem",
                color: saveMessage?.includes("successfully")
                  ? "success.main"
                  : "error.main",
              }}
            >
              {saveMessage ?? highlightError}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}
