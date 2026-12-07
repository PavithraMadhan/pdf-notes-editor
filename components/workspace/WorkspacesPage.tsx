
"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useRouter } from "next/navigation";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";

import { getWorkspaceById } from "@/lib/storage/workspaceStorage";
import WorkspaceDocuments from "@/components/workspace/WorkspaceDocuments";

interface WorkspacePageProps {
  workspaceId: string;
}

export default function WorkspacesPage({
  workspaceId,
}: WorkspacePageProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(0);

  const workspace = useLiveQuery(
    () => getWorkspaceById(workspaceId),
    [workspaceId]
  );

  if (workspace === undefined) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "20rem",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!workspace) {
    return (
      <Box sx={{ p: "2rem" }}>
        <Alert severity="error">
          Workspace not found. It may have been deleted.
        </Alert>

        <Button
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={() => router.push("/workspaces")}
          sx={{ mt: "1rem", textTransform: "none" }}
        >
          Back to Workspaces
        </Button>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        width: "100%",
        p: { xs: "1rem", md: "2rem" },
        boxSizing: "border-box",
      }}
    >
      <Box>
        <Button
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={() => router.push("/workspaces")}
          sx={{ mb: "1rem", textTransform: "none" }}
        >
          Back to Workspaces
        </Button>

        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {workspace.name}
        </Typography>

        {workspace.description && (
          <Typography
            variant="body1"
            sx={{ color: "text.secondary", mt: "0.5rem" }}
          >
            {workspace.description}
          </Typography>
        )}
      </Box>

      <Paper sx={{ width: "100%", overflowX: "auto" }}>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Documents" />
          <Tab label="Collections" />
          <Tab label="Research Canvas" />
        </Tabs>
      </Paper>

      {activeTab === 0 && (
        <WorkspaceDocuments workspaceId={workspace.id} />
      )}

      {activeTab === 1 && (
        <Box sx={{ p: "1rem 0" }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Research Collections
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Your collected excerpts, highlights, notes, and image snippets
            from all documents in this workspace will appear here.
          </Typography>
        </Box>
      )}

      {activeTab === 2 && (
        <Box sx={{ p: "1rem 0" }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Research Canvas
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Arrange your collected research and connect related ideas here.
          </Typography>
        </Box>
      )}
    </Box>
  );
}
