
"use client";

import {
  Box,
  IconButton,
  Paper,
  Typography,
  Divider,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import FormatQuoteOutlinedIcon from "@mui/icons-material/FormatQuoteOutlined";

import { useExcerpts } from "@/hooks/useExcerpts";

interface ExcerptsPanelProps {
  workspaceId: string;
}

export default function ExcerptsPanel({
  workspaceId,
}: ExcerptsPanelProps) {
  const { excerpts, loading, remove } = useExcerpts(workspaceId);

  const handleDelete = async (excerptId: string) => {
    try {
      await remove(excerptId);
    } catch (error) {
      console.error("Failed to delete excerpt:", error);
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
          <FormatQuoteOutlinedIcon color="action" />

          <Typography variant="h6">
            Excerpts
          </Typography>
        </Box>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          {excerpts.length} saved
        </Typography>
      </Box>

      <Divider sx={{ mb: "1rem" }} />

      {/* Excerpt list */}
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
        {loading ? (
          <Typography
            variant="body2"
            color="text.secondary"
          >
            Loading excerpts...
          </Typography>
        ) : excerpts.length === 0 ? (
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
            <FormatQuoteOutlinedIcon
              sx={{
                fontSize: "2rem",
                color: "text.disabled",
              }}
            />

            <Typography
              variant="body2"
              color="text.secondary"
            >
              No excerpts yet.
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Select text in the PDF and save it to collect
              important passages here.
            </Typography>
          </Box>
        ) : (
          excerpts.map((excerpt: {
            id: string;
            pageNumber: number;
            selectedText: string;
            createdAt: string | Date;
          }) => (
            <Paper
              key={excerpt.id}
              variant="outlined"
              sx={{
                p: "0.875rem",
                borderRadius: "0.625rem",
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
                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Page {excerpt.pageNumber}
                </Typography>

                <IconButton
                  size="small"
                  aria-label="Delete excerpt"
                  onClick={() => handleDelete(excerpt.id)}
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
                }}
              >
                {excerpt.selectedText}
              </Typography>

              <Typography
                variant="caption"
                color="text.disabled"
                sx={{
                  display: "block",
                  mt: "0.75rem",
                }}
              >
                Saved {new Date(excerpt.createdAt).toLocaleString()}
              </Typography>
            </Paper>
          ))
        )}
      </Box>
    </Paper>
  );
}
