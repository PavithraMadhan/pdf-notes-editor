
"use client";

import { Box, Typography } from "@mui/material";

import DocumentUpload from "@/components/documents/DocumentUpload";
import DocumentList from "@/components/documents/DocumentList";

interface WorkspaceDocumentsProps {
  workspaceId: string;
}

export default function WorkspaceDocuments({
  workspaceId,
}: WorkspaceDocumentsProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: "700" }}>
            Documents
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Upload and manage your research PDFs.
          </Typography>
        </Box>

        <DocumentUpload workspaceId={workspaceId} />
      </Box>

      <DocumentList workspaceId={workspaceId} />
    </Box>
  );
}
