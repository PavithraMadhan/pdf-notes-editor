
"use client";

import { useState } from "react";
import { Box, Typography } from "@mui/material";

import DashboardHeader from "@/components/dashboard/DashboardHeader";
import WorkspaceCard from "../components/dashboard/WorkspaceCard";
import RecentDocuments from "../components/dashboard/RecentDocuments";

import {
  workspaces as initialWorkspaces,
  recentDocuments,
} from "../data/mockData";

import type { Workspace } from "../types";

export default function DashboardPage() {
  const [workspaces, setWorkspaces] = useState(initialWorkspaces);

  const handleCreateWorkspace = (
    name: string,
    description: string
  ) => {
    const newWorkspace: Workspace = {
      id: crypto.randomUUID(),
      name,
      description,
      documentCount: 0,
      updatedAt: "Created just now",
      color: "#E6EAF0",
    };

    setWorkspaces((current) => [newWorkspace, ...current]);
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
        <Typography
          variant="h6"
          sx={{ mb: "1rem" }}
        >
          Your workspaces
        </Typography>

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
            />
          ))}
        </Box>
      </Box>

      <RecentDocuments documents={recentDocuments} />
    </Box>
  );
}
