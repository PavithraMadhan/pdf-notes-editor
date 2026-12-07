
"use client";

import { useRef, useState } from "react";
import {
  Button,
  CircularProgress,
  Alert,
  Box,
} from "@mui/material";

import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";

import { useDocuments } from "@/hooks/useDocuments";

interface DocumentUploadProps {
  workspaceId: string;
  folderId?: string | null;
  onUploaded?: (documentId: string) => void;
}

export default function DocumentUpload({
  workspaceId,
  folderId = null,
  onUploaded,
}: DocumentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const { upload } = useDocuments(workspaceId);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setError(null);
      setUploading(true);
      console.log("Upload workspace ID:", workspaceId);

      const document = await upload(file, folderId);

      onUploaded?.(document.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload PDF."
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <Box>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={handleFileChange}
      />

      <Button
        variant="contained"
        startIcon={
          uploading ? (
            <CircularProgress size="1rem" color="inherit" />
          ) : (
            <UploadFileOutlinedIcon />
          )
        }
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        sx={{
          textTransform: "none",
          borderRadius: "0.5rem",
          px: "1.25rem",
          py: "0.625rem",
        }}
      >
        {uploading ? "Uploading..." : "Upload PDF"}
      </Button>

      {error && (
        <Alert
          severity="error"
          sx={{ mt: "0.75rem" }}
        >
          {error}
        </Alert>
      )}
    </Box>
  );
}
