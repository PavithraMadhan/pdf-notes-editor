"use client";

import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";

interface DashboardHeaderProps {
  onCreateWorkspace: (
    name: string,
    description: string
  ) => void | Promise<void>;
}

export default function DashboardHeader({
  onCreateWorkspace,
}: DashboardHeaderProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) return;

    await onCreateWorkspace(name.trim(), description.trim());

    setName("");
    setDescription("");
    setOpen(false);
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4">Good to see you</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            Pick up where you left off.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddOutlinedIcon />}
          onClick={() => setOpen(true)}
        >
          New workspace
        </Button>
      </Box>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Create a workspace</DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Workspace name"
            placeholder="e.g. Design Research"
            value={name}
            onChange={(event) => setName(event.target.value)}
            margin="normal"
          />

          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Description"
            placeholder="What will you be researching?"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            margin="normal"
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={!name.trim()}
          >
            Create workspace
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}