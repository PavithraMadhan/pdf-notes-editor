
"use client";

import { Box, Typography } from "@mui/material";

import DashboardHeader from "@/components/dashboard/DashboardHeader";
import WorkspaceCard from "@/components/dashboard/WorkspaceCard";
import RecentDocuments from "@/components/dashboard/RecentDocuments";

import { recentDocuments } from "@/data/mockData";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { useState } from "react";

export default function DashboardPage() {
  const {
    workspaces,
    loading,
    error,
    create,
    remove,
  } = useWorkspaces();

  const [workspaceToDelete, setWorkspaceToDelete] =
    useState<string | null>(null);

  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteWorkspace = (workspaceId: string) => {
    setDeleteError(null);
    setWorkspaceToDelete(workspaceId);
  };

  const handleCreateWorkspace = async (
    name: string,
    description: string
  ) => {
    try {
      await create(name, description);
    } catch (err) {
      console.error("Failed to create workspace:", err);
    }
  };

  return (
    <Box
      sx={{
        maxWidth: "75rem",
        mx: "auto",
        px: {
          xs: "1rem",
          sm: "2rem",
          lg: "2.5rem",
        },
        py: {
          xs: "2rem",
          md: "3rem",
        },
      }}
    >
      <DashboardHeader
        onCreateWorkspace={handleCreateWorkspace}
      />

      <Box sx={{ mb: "2rem" }}>
        <Typography variant="h6" sx={{ mb: "1rem" }}>
          Your workspaces
        </Typography>

        {error && (
          <Typography color="error" sx={{ mb: "1rem" }}>
            {error}
          </Typography>
        )}

        {loading ? (
          <Typography color="text.secondary">
            Loading workspaces...
          </Typography>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(3, minmax(0, 1fr))",
              },
              gap: "1rem",
            }}
          >
            {workspaces.map((workspace) => (
              <WorkspaceCard
                key={workspace.id}
                workspace={workspace}
                onDelete={handleDeleteWorkspace}
              />
            ))}
          </Box>
        )}
      </Box>

      <RecentDocuments documents={recentDocuments} />
    </Box>
  );
}
