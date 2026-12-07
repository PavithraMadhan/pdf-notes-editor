"use client";

import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import StickyNote2OutlinedIcon from "@mui/icons-material/StickyNote2Outlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import DeleteIcon from "@mui/icons-material/Delete";

import { getDocumentById } from "@/lib/storage/documentStorage";
import { useNotes } from "@/hooks/useNotes";

interface NotesPanelProps {
  documentId: string;
}

export default function NotesPanel({
  documentId,
}: NotesPanelProps) {
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [isCreatingNote, setIsCreatingNote] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [workspaceId, setWorkspaceId] = useState("");
  const [documentLoading, setDocumentLoading] = useState(true);

  const {
    notes,
    loading,
    error,
    create,
    update,
    remove,
  } = useNotes(workspaceId);

  useEffect(() => {
    let cancelled = false;

    async function loadDocument() {
      try {
        setDocumentLoading(true);

        const document = await getDocumentById(documentId);

        if (!document) {
          throw new Error("Document not found.");
        }

        if (!cancelled) {
          setWorkspaceId(document.workspaceId);
        }
      } catch (err) {
        console.error("Failed to load document:", err);
      } finally {
        if (!cancelled) {
          setDocumentLoading(false);
        }
      }
    }

    loadDocument();

    return () => {
      cancelled = true;
    };
  }, [documentId]);

  const documentNotes = notes.filter(
    (note) => note.documentId === documentId
  );

  const handleCreateNote = () => {
    setNewNoteTitle("");
    setNewNoteContent("");
    setSaveSuccess(false);
    setIsCreatingNote(true);
  };

  const handleSaveNote = async () => {
    try {
      await create(
        newNoteTitle.trim() || "Untitled note",
        newNoteContent.trim(),
        documentId
      );

      setNewNoteTitle("");
      setNewNoteContent("");
      setIsCreatingNote(false);
      setSaveSuccess(true);
    } catch (err) {
      console.error("Failed to save note:", err);
    }
  };

  const handleUpdateNote = async (
    noteId: string,
    field: "title" | "content",
    value: string
  ) => {
    try {
      await update(noteId, {
        [field]: value,
      });
    } catch (err) {
      console.error("Failed to update note:", err);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await remove(noteId);
    } catch (err) {
      console.error("Failed to delete note:", err);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        p: "1.25rem",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "0.75rem",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: "1rem",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <StickyNote2OutlinedIcon color="action" />

          <Typography variant="h6">
            Notes
          </Typography>
        </Box>

        <Button
          size="small"
          startIcon={<AddOutlinedIcon />}
          onClick={handleCreateNote}
          disabled={!workspaceId || documentLoading}
        >
          New note
        </Button>
      </Box>

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: "0.75rem" }}>
          {error}
        </Alert>
      )}

      {/* Notes list */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
        }}
      >
        {documentLoading || loading ? (
          <Typography variant="body2" color="text.secondary">
            Loading notes...
          </Typography>
        ) : documentNotes.length === 0 ? (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              gap: "0.5rem",
              p: "1rem",
            }}
          >
            <StickyNote2OutlinedIcon
              sx={{
                fontSize: "2rem",
                color: "text.disabled",
              }}
            />

            <Typography variant="body2" color="text.secondary">
              No notes yet.
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Create a note to record your thoughts and research.
            </Typography>
          </Box>
        ) : (
          documentNotes.map((note) => (
            <Paper
              key={note.id}
              variant="outlined"
              sx={{
                p: "0.875rem",
                borderRadius: "0.625rem",
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  mb: "0.5rem",
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  variant="standard"
                  defaultValue={note.title}
                  placeholder="Note title"
                  onBlur={(event) =>
                    handleUpdateNote(
                      note.id,
                      "title",
                      event.target.value
                    )
                  }
                  slotProps={{
                    input: {
                      disableUnderline: true,
                    },
                  }}
                  sx={{
                    "& input": {
                      fontWeight: 600,
                    },
                  }}
                />

                <IconButton
                  size="small"
                  aria-label="Delete note"
                  onClick={() => handleDeleteNote(note.id)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>

              <TextField
                fullWidth
                multiline
                minRows={3}
                maxRows={8}
                variant="outlined"
                size="small"
                defaultValue={note.content}
                placeholder="Write your thoughts here..."
                onBlur={(event) =>
                  handleUpdateNote(
                    note.id,
                    "content",
                    event.target.value
                  )
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontSize: "0.875rem",
                  },
                }}
              />
            </Paper>
          ))
        )}
      </Box>

      {/* New note editor */}
      {isCreatingNote && (
        <Paper
          variant="outlined"
          sx={{
            p: "1rem",
            mb: "1rem",
            borderRadius: "0.625rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <TextField
            fullWidth
            size="small"
            label="Note title"
            placeholder="Give your note a title"
            value={newNoteTitle}
            onChange={(event) => setNewNoteTitle(event.target.value)}
          />

          <TextField
            fullWidth
            multiline
            minRows={4}
            label="Note content"
            placeholder="Write your thoughts here..."
            value={newNoteContent}
            onChange={(event) => setNewNoteContent(event.target.value)}
          />

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.75rem",
              mt: "0.5rem",
            }}
          >
            <Button
              size="small"
              color="inherit"
              onClick={() => setIsCreatingNote(false)}
            >
              Cancel
            </Button>

            <Button
              size="small"
              variant="contained"
              onClick={handleSaveNote}
              disabled={!newNoteTitle.trim() && !newNoteContent.trim()}
            >
              Save Note
            </Button>
          </Box>
        </Paper>
      )}

      {saveSuccess && (
        <Alert
          severity="success"
          onClose={() => setSaveSuccess(false)}
          sx={{ mb: "1rem" }}
        >
          Note saved successfully.
        </Alert>
      )}
    </Paper>
  );
}
