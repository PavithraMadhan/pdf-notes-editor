
"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Box,
  IconButton,
  Paper,
  Typography,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";

import { db } from "@/lib/db";
import { deleteImageSnippet } from "@/lib/storage/imageSnippetStorage";

interface ImageSnippetsPanelProps {
  workspaceId: string;
}

export default function ImageSnippetsPanel({
  workspaceId,
}: ImageSnippetsPanelProps) {
  const [error, setError] = useState<string | null>(null);

  const snippets = useLiveQuery(
    () =>
      db.imageSnippets
        .where("workspaceId")
        .equals(workspaceId)
        .toArray(),
    [workspaceId],
    []
  );

  const handleDelete = async (id: string) => {
    try {
      setError(null);
      await deleteImageSnippet(id);
    } catch {
      setError("Unable to delete this image snippet.");
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        flexShrink: 0,
        p: "1.25rem",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "0.75rem",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          mb: "1rem",
        }}
      >
        <ImageOutlinedIcon color="action" />

        <Typography variant="h6">
          Image snippets
        </Typography>

        <Typography
          variant="body2"
          sx={{
            ml: "auto",
            color: "text.secondary",
          }}
        >
          {snippets?.length ?? 0}
        </Typography>
      </Box>

      {snippets?.length === 0 && (
        <Typography
          variant="body2"
          sx={{ color: "text.secondary" }}
        >
          Captured image snippets will appear here.
        </Typography>
      )}

      {snippets?.map((snippet) => (
        <Box
          key={snippet.id}
          sx={{
            display: "flex",
            gap: "1rem",
            alignItems: "flex-start",
            py: "0.75rem",
            borderBottom: "1px solid",
            borderColor: "divider",
            "&:last-child": {
              borderBottom: 0,
            },
          }}
        >
          <Box
            component="img"
            src={URL.createObjectURL(snippet.image)}
            alt={`Image snippet from page ${snippet.pageNumber}`}
            sx={{
              width: "7rem",
              maxHeight: "7rem",
              objectFit: "contain",
              borderRadius: "0.5rem",
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.default",
            }}
          />

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                overflowWrap: "anywhere",
              }}
            >
              {snippet.documentName}
            </Typography>

            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              Page {snippet.pageNumber}
            </Typography>

            <Typography
              variant="caption"
              sx={{ display: "block", color: "text.secondary" }}
            >
              {new Date(snippet.createdAt).toLocaleDateString()}
            </Typography>
          </Box>

          <IconButton
            size="small"
            aria-label="Delete image snippet"
            onClick={() => handleDelete(snippet.id)}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ))}

      {error && (
        <Typography
          variant="caption"
          sx={{
            display: "block",
            mt: "0.75rem",
            color: "error.main",
          }}
        >
          {error}
        </Typography>
      )}
    </Paper>
  );
}
