
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { Box, Paper, Typography } from "@mui/material";

import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";

import { db } from "@/lib/db";

import PdfViewer from "@/components/pdf/PdfViewer";
import ExcerptsPanel from "@/components/workspace/ExcerptsPanel";
import HighlightsPanel from "@/components/workspace/HighlightsPanel";
import NotesPanel from "@/components/workspace/NotesPanel";
import ImageSnippetsPanel from "@/components/workspace/ImageSnippetsPanel";

interface DocumentWorkspaceProps {
  documentId: string;
}

export default function DocumentWorkspace({
  documentId,
}: DocumentWorkspaceProps) {
  const document = useLiveQuery(
    () => db.documents.get(documentId),
    [documentId]
  );

  return (
    <Box
      sx={{
        display: "flex",
        width: "100%",
        height: "calc(100dvh - 4rem)",
        minHeight: "35rem",
        gap: "1rem",
        p: "1rem",
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      {/* PDF Viewer */}
      <Paper
        elevation={0}
        sx={{
          flex: 6,
          minWidth: 0,
          height: "100%",
          overflow: "hidden",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "0.75rem",
        }}
      >
        <PdfViewer documentId={documentId} />
      </Paper>

      {/* Research workspace */}
      <Box
        sx={{
          flex: 4,
          minWidth: 0,
          minHeight: 0,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          overflowY: "auto",
          overflowX: "hidden",
          alignItems: "stretch",
        }}
      >
        {document?.workspaceId && (
          <>
            <ExcerptsPanel workspaceId={document.workspaceId} />

            <ImageSnippetsPanel workspaceId={document.workspaceId} />
          </>
        )}

        <HighlightsPanel documentId={documentId} />

        <NotesPanel documentId={documentId} />

        {/* Research canvas */}
        <Paper
          elevation={0}
          sx={{
            flexShrink: 0,
            minHeight: "10rem",
            p: "1.25rem",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "0.75rem",
            overflow: "auto",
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
            <AccountTreeOutlinedIcon color="action" />

            <Typography variant="h6">
              Research canvas
            </Typography>
          </Box>

          <Typography
            variant="body2"
            sx={{ color: "text.secondary" }}
          >
            Organize your notes, highlights, and document references visually here.
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}
