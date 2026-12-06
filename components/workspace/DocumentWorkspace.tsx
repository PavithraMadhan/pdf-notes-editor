
"use client";

import { Box, Paper, Typography } from "@mui/material";

import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import StickyNote2OutlinedIcon from "@mui/icons-material/StickyNote2Outlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";

import PdfViewer from "@/components/pdf/PdfViewer";

interface DocumentWorkspaceProps {
  documentId: string;
}

export default function DocumentWorkspace({
  documentId,
}: DocumentWorkspaceProps) {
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
          height: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        {/* Notes panel */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            minHeight: 0,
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
            <StickyNote2OutlinedIcon color="action" />

            <Typography variant="h6">
              Notes
            </Typography>
          </Box>

          <Typography variant="body2" color="text.secondary">
            Your document notes will appear here.
          </Typography>
        </Paper>

        {/* Research canvas */}
        <Paper
          elevation={0}
          sx={{
            flex: 1.5,
            minHeight: 0,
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

          <Typography variant="body2" color="text.secondary">
            Organize your notes, highlights, and document references
            visually here.
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}
