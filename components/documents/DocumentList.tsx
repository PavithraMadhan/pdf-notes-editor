
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import DeleteIcon from "@mui/icons-material/Delete";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";

import { useDocuments } from "@/hooks/useDocuments";
import { formatFileSize } from "@/lib/utils/fileUtils";
import { formatDate } from "@/lib/utils/dateUtils";

interface DocumentListProps {
  workspaceId: string;
}

export default function DocumentList({
  workspaceId,
}: DocumentListProps) {
  const router = useRouter();

  const {
    documents,
    loading,
    error,
    rename,
    remove,
  } = useDocuments(workspaceId);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleRename = async (documentId: string) => {
    if (!newName.trim()) {
      setActionError("Document name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setActionError(null);

      await rename(documentId, newName);

      setEditingId(null);
      setNewName("");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to rename document."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (documentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this PDF and its linked notes and highlights?"
    );

    if (!confirmed) return;

    try {
      setActionError(null);
      await remove(documentId);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to delete document."
      );
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: "2rem" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(error || actionError) && (
        <Alert severity="error">
          {actionError || error}
        </Alert>
      )}

      {!documents || documents.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: "3rem",
            textAlign: "center",
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: "0.75rem",
          }}
        >
          <PictureAsPdfOutlinedIcon
            sx={{ fontSize: "3rem", color: "text.secondary" }}
          />

          <Typography variant="h6" sx={{ mt: "1rem" }}>
            No documents yet
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Upload a PDF to start organizing your research.
          </Typography>
        </Paper>
      ) : (
        documents.map((document) => (
          <Paper
            key={document.id}
            elevation={0}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              p: "1rem",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: "0.75rem",
            }}
          >
            <PictureAsPdfOutlinedIcon
              color="error"
              sx={{ fontSize: "2rem" }}
            />

            <Box sx={{ flex: 1, minWidth: 0 }}>
              {editingId === document.id ? (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <TextField
                    size="small"
                    fullWidth
                    value={newName}
                    onChange={(event) => setNewName(event.target.value)}
                    disabled={saving}
                  />

                  <IconButton
                    onClick={() => handleRename(document.id)}
                    disabled={saving}
                    aria-label="Save document name"
                  >
                    <SaveOutlinedIcon />
                  </IconButton>

                  <IconButton
                    onClick={() => {
                      setEditingId(null);
                      setNewName("");
                    }}
                    disabled={saving}
                    aria-label="Cancel rename"
                  >
                    <CloseOutlinedIcon />
                  </IconButton>
                </Box>
              ) : (
                <>
                  <Typography
                  variant="subtitle1"
                    sx= {{
                    fontWeight: "600",
                    wrap: "noWrap"}}
                  >
                    {document.name}
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    {formatFileSize(document.fileSize)} · Uploaded{" "}
                    {formatDate(document.createdAt)}
                    {document.pageCount
                      ? ` · ${document.pageCount} pages`
                      : ""}
                  </Typography>
                </>
              )}
            </Box>

            {editingId !== document.id && (
              <>
                <IconButton
                  onClick={() => {
                    setEditingId(document.id);
                    setNewName(document.name.replace(/\.pdf$/i, ""));
                    setActionError(null);
                  }}
                  aria-label="Rename document"
                >
                  <EditOutlinedIcon />
                </IconButton>

                <IconButton
                  onClick={() =>
                    router.push(`/documents/${document.id}`)
                  }
                  aria-label="Open document"
                >
                  <OpenInNewOutlinedIcon />
                </IconButton>

                <IconButton
                  onClick={() => handleDelete(document.id)}
                  aria-label="Delete document"
                  color="error"
                >
                  <DeleteIcon />
                </IconButton>
              </>
            )}
          </Paper>
        ))
      )}
    </Box>
  );
}
