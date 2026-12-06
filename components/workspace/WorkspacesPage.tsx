
"use client";

import {
  Alert,
  Box,
  CircularProgress,
  Typography,
} from "@mui/material";

import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";

import { useWorkspaces } from "@/hooks/useWorkspaces";
import WorkspaceCard from "@/components/dashboard/WorkspaceCard";

export default function WorkspacesPage() {
  const { workspaces, loading, error } = useWorkspaces();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        width: "100%",
        p: { xs: "1rem", md: "2rem" },
      }}
    >
      <Box>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          Workspaces
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mt: "0.5rem",
          }}
        >
          Organize your documents and research projects.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error">
          {error}
        </Alert>
      )}

      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            py: "4rem",
          }}
        >
          <CircularProgress />
        </Box>
      ) : workspaces.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            py: "5rem",
            gap: "0.75rem",
          }}
        >
          <FolderOutlinedIcon
            sx={{
              fontSize: "3rem",
              color: "text.secondary",
            }}
          />

          <Typography
            variant="h6"
            sx={{ fontWeight: 600 }}
          >
            No workspaces yet
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: "text.secondary" }}
          >
            Create a workspace from your dashboard to get started.
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            gap: "1.25rem",
          }}
        >
          {workspaces.map((workspace) => (
            <WorkspaceCard
              key={workspace.id}
              workspace={workspace}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
