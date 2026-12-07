
"use client";

import { useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material";

import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";

import { useWorkspaces } from "@/hooks/useWorkspaces";
import WorkspaceCard from "@/components/dashboard/WorkspaceCard";

export default function WorkspacesListPage() {
  const {
    workspaces,
    loading,
    error,
    remove,
  } = useWorkspaces();

  const [workspaceToDelete, setWorkspaceToDelete] =
    useState<string | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const selectedWorkspace = workspaces.find(
    (workspace) => workspace.id === workspaceToDelete
  );

  const handleDeleteWorkspace = (workspaceId: string) => {
    setDeleteError(null);
    setWorkspaceToDelete(workspaceId);
  };

  const handleConfirmDelete = async () => {
    if (!workspaceToDelete || deleting) return;

    try {
      setDeleting(true);
      setDeleteError(null);

      await remove(workspaceToDelete);

      setWorkspaceToDelete(null);
    } catch (err) {
      console.error("Failed to delete workspace:", err);

      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete workspace. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleCloseDeleteDialog = () => {
    if (deleting) return;

    setWorkspaceToDelete(null);
    setDeleteError(null);
  };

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

      {error && <Alert severity="error">{error}</Alert>}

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
              onDelete={handleDeleteWorkspace}
            />
          ))}
        </Box>
      )}

      <Dialog
        open={Boolean(workspaceToDelete)}
        onClose={handleCloseDeleteDialog}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Delete workspace?
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{" "}
            <strong>
              {selectedWorkspace?.name ?? "this workspace"}
            </strong>
            ?
          </DialogContentText>

          <Alert severity="warning" sx={{ mt: "1rem" }}>
            This will permanently delete the workspace and
            all its associated documents, folders, notes,
            highlights, excerpts, and research canvas content.
            This action cannot be undone.
          </Alert>

          {deleteError && (
            <Alert severity="error" sx={{ mt: "1rem" }}>
              {deleteError}
            </Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ p: "1rem", pt: 0 }}>
          <Button
            onClick={handleCloseDeleteDialog}
            disabled={deleting}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>

          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            sx={{ textTransform: "none" }}
          >
            {deleting ? "Deleting..." : "Delete workspace"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
