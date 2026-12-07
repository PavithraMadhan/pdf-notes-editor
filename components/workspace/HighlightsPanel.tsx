
"use client";

import { useEffect, useState } from "react";

import {
  Box,
  Divider,
  IconButton,
  Paper,
  Typography,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import HighlightAltOutlinedIcon from "@mui/icons-material/HighlightAltOutlined";

import { getDocumentById } from "@/lib/storage/documentStorage";
import { useHighlights } from "@/hooks/useHighlights";

interface HighlightsPanelProps {
  documentId: string;
}

export default function HighlightsPanel({
  documentId,
}: HighlightsPanelProps) {
  const [workspaceId, setWorkspaceId] = useState("");

  const {
    highlights,
    loading,
    remove,
  } = useHighlights(workspaceId);

useEffect(() => {
  let cancelled = false;

  async function loadDocument() {
    try {
      const document = await getDocumentById(documentId);

      if (!cancelled) {
        setWorkspaceId(document?.workspaceId ?? "");
      }
    } catch (error) {
      console.error("Failed to load document:", error);
    }
  }

  loadDocument();

  return () => {
    cancelled = true;
  };
}, [documentId]);

  const documentHighlights = highlights.filter(
    (highlight) => highlight.documentId === documentId
  );

  const handleDelete = async (highlightId: string) => {
    try {
      await remove(highlightId);
    } catch (error) {
      console.error("Failed to delete highlight:", error);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        p: "1.25rem",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "0.75rem",
        overflow: "hidden",
      }}
    >
      {/* Panel heading */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: "1rem",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <HighlightAltOutlinedIcon color="action" />

          <Typography variant="h6">
            Highlights
          </Typography>
        </Box>

        <Typography
          variant="caption"
          sx={{ color: "text.secondary" }}
        >
          {documentHighlights.length} saved
        </Typography>
      </Box>

      <Divider sx={{ mb: "1rem" }} />

      {/* Highlight list */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
        }}
      >
        {loading || !workspaceId ? (
          <Typography
            variant="body2"
            sx={{ color: "text.secondary" }}
          >
            Loading highlights...
          </Typography>
        ) : documentHighlights.length === 0 ? (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              gap: "0.5rem",
              p: "1rem",
            }}
          >
            <HighlightAltOutlinedIcon
              sx={{
                fontSize: "2rem",
                color: "text.disabled",
              }}
            />

            <Typography
              variant="body2"
              sx={{ color: "text.secondary" }}
            >
              No highlights yet.
            </Typography>

            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              Select text in the PDF and save it as a highlight.
            </Typography>
          </Box>
        ) : (
          documentHighlights.map((highlight) => (
            <Paper
              key={highlight.id}
              variant="outlined"
              sx={{
                p: "0.875rem",
                borderRadius: "0.625rem",
                borderLeft: "4px solid",
                borderLeftColor: highlight.color,
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: "0.5rem",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <Box
                    sx={{
                      width: "0.75rem",
                      height: "0.75rem",
                      borderRadius: "50%",
                      bgcolor: highlight.color,
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  />

                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    Page {highlight.pageNumber}
                  </Typography>
                </Box>

                <IconButton
                  size="small"
                  aria-label="Delete highlight"
                  onClick={() => handleDelete(highlight.id)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>

              <Typography
                variant="body2"
                sx={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  lineHeight: 1.6,
                  backgroundColor: `${highlight.color}55`,
                  p: "0.5rem",
                  borderRadius: "0.375rem",
                }}
              >
                {highlight.selectedText}
              </Typography>

              {highlight.note && (
                <Typography
                  variant="body2"
                  sx={{
                    mt: "0.5rem",
                    color: "text.secondary",
                  }}
                >
                  {highlight.note}
                </Typography>
              )}

              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  mt: "0.75rem",
                  color: "text.disabled",
                }}
              >
                Saved {new Date(highlight.createdAt).toLocaleString()}
              </Typography>
            </Paper>
          ))
        )}
      </Box>
    </Paper>
  );
}
