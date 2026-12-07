
"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useRouter } from "next/navigation";
import ResearchCollections from "@/components/workspace/ResearchCollections";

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
import ResearchCanvas from "@/components/workspace/ResearchCanvas";

interface WorkspacePageProps {
  workspaceId: string;
}

const getTabStorageKey = (workspaceId: string) =>
  `workspace-${workspaceId}-active-tab`;

const getSavedTab = (workspaceId: string): number => {
  if (typeof window === "undefined") return 0;

  try {
    const savedTab = localStorage.getItem(
      getTabStorageKey(workspaceId)
    );

    const parsedTab = savedTab === null ? 0 : Number(savedTab);

    return Number.isInteger(parsedTab) && parsedTab >= 0 && parsedTab <= 2
      ? parsedTab
      : 0;
  } catch {
    return 0;
  }
};

export default function WorkspacesPage({
  workspaceId,
}: WorkspacePageProps) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState(() =>
    getSavedTab(workspaceId)
  );

  const workspace = useLiveQuery(
    () => getWorkspaceById(workspaceId),
    [workspaceId]
  );

  const handleTabChange = (
    _: React.SyntheticEvent,
    newValue: number
  ) => {
    setActiveTab(newValue);

    try {
      localStorage.setItem(
        getTabStorageKey(workspaceId),
        String(newValue)
      );
    } catch {
      // Tab navigation still works if storage is unavailable.
    }
  };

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
          disableRipple
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={() => router.push("/workspaces")}
          sx={{
            mb: "1rem",
            textTransform: "none",
            transition: "none",
            "&:hover": {
              transform: "none",
            },
            "&:active": {
              transform: "none",
            },
          }}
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
          disableRipple
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={() => router.push("/workspaces")}
          sx={{
            mb: "1rem",
            textTransform: "none",
            transition: "none",
            "&:hover": {
              transform: "none",
            },
            "&:active": {
              transform: "none",
            },
          }}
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
          onChange={handleTabChange}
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
        <ResearchCollections workspaceId={workspace.id} />
      )}

      {activeTab === 2 && (
        <ResearchCanvas workspaceId={workspace.id} />
      )}
    </Box>
  );
}
