
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  TextField,
  Typography,
  IconButton,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";

import { useEffect, useMemo, useState } from "react";

import { db } from "@/lib/db";

import {
  deleteExcerpt,
  getExcerptsByWorkspace,
  updateExcerpt,
} from "@/lib/storage/excerptStorage";

import {
  deleteHighlight,
  getHighlightsByWorkspace,
  updateHighlight,
} from "@/lib/storage/highlightStorage";

import {
  deleteNote,
  getNotesByWorkspace,
  updateNote,
} from "@/lib/storage/noteStorage";

import {
  deleteImageSnippet,
  getImageSnippetsByWorkspace,
} from "@/lib/storage/imageSnippetStorage";

import {
  addCanvasItem,
  duplicateCanvasItem,
  getCanvasItems,
} from "@/lib/storage/canvasStorage";

interface ResearchCollectionsProps {
  workspaceId: string;
}

type CollectionCanvasItemType =
  | "excerpt"
  | "highlight"
  | "note"
  | "imageSnippet";

function ImageSnippetPreview({
  image,
  alt,
}: {
  image: Blob;
  alt: string;
}) {
  const imageUrl = useMemo(
    () => URL.createObjectURL(image),
    [image]
  );

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  return (
    <Box
      component="img"
      src={imageUrl}
      alt={alt}
      sx={{
        width: "100%",
        maxHeight: "15rem",
        objectFit: "contain",
        borderRadius: "0.5rem",
        backgroundColor: "action.hover",
      }}
    />
  );
}

function CanvasItemActions({
  isAdded,
  isAdding,
  onAdd,
  onDuplicate,
}: {
  isAdded: boolean;
  isAdding: boolean;
  onAdd: () => void;
  onDuplicate: () => void;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "0.5rem",
      }}
    >
      <Button
        variant="outlined"
        size="small"
        disabled={isAdded || isAdding}
        onClick={onAdd}
        sx={{
          alignSelf: "flex-start",
          textTransform: "none",
        }}
      >
        {isAdding && !isAdded
          ? "Adding..."
          : isAdded
            ? "Added to Canvas"
            : "Add to Canvas"}
      </Button>

      {isAdded && (
        <Button
          variant="text"
          size="small"
          disabled={isAdding}
          onClick={onDuplicate}
          sx={{
            textTransform: "none",
          }}
        >
          {isAdding ? "Duplicating..." : "Duplicate"}
        </Button>
      )}
    </Box>
  );
}

export default function ResearchCollections({
  workspaceId,
}: ResearchCollectionsProps) {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editedNoteTitle, setEditedNoteTitle] = useState("");
  const [editedNoteContent, setEditedNoteContent] = useState("");

  const [editingHighlightId, setEditingHighlightId] = useState<string | null>(
    null
  );
  const [editedHighlightText, setEditedHighlightText] = useState("");
  const [editedHighlightNote, setEditedHighlightNote] = useState("");

  const [editingExcerptId, setEditingExcerptId] = useState<string | null>(null);
  const [editedExcerptText, setEditedExcerptText] = useState("");

  const [addingCanvasItemKeys, setAddingCanvasItemKeys] = useState<Set<string>>(
    new Set()
  );

  const excerpts = useLiveQuery(
    () => getExcerptsByWorkspace(workspaceId),
    [workspaceId]
  );

  const highlights = useLiveQuery(
    () => getHighlightsByWorkspace(workspaceId),
    [workspaceId]
  );

  const notes = useLiveQuery(
    () => getNotesByWorkspace(workspaceId),
    [workspaceId]
  );

  const imageSnippets = useLiveQuery(
    () => getImageSnippetsByWorkspace(workspaceId),
    [workspaceId]
  );

  const documents = useLiveQuery(
    () =>
      db.documents
        .where("workspaceId")
        .equals(workspaceId)
        .toArray(),
    [workspaceId]
  );

  const canvasItems = useLiveQuery(
    () => getCanvasItems(workspaceId),
    [workspaceId]
  );

  const loading =
    excerpts === undefined ||
    highlights === undefined ||
    notes === undefined ||
    imageSnippets === undefined ||
    documents === undefined ||
    canvasItems === undefined;

  const getCanvasItemKey = (
    type: CollectionCanvasItemType,
    referenceId: string
  ) => `${type}:${referenceId}`;

  const isAlreadyOnCanvas = (
    type: CollectionCanvasItemType,
    referenceId: string
  ) =>
    canvasItems?.some(
      (item) => item.type === type && item.referenceId === referenceId
    ) ?? false;

  const handleAddToCanvas = async (
    type: CollectionCanvasItemType,
    referenceId: string
  ) => {
    const key = getCanvasItemKey(type, referenceId);

    if (
      isAlreadyOnCanvas(type, referenceId) ||
      addingCanvasItemKeys.has(key)
    ) {
      return;
    }

    setAddingCanvasItemKeys((previous) => {
      const next = new Set(previous);
      next.add(key);
      return next;
    });

    try {
      await addCanvasItem(workspaceId, type, referenceId);
    } catch (error) {
      if (
        !(error instanceof Error) ||
        error.message !== "This item is already on the canvas."
      ) {
        console.error(`Failed to add ${type} to canvas:`, error);
      }
    } finally {
      setAddingCanvasItemKeys((previous) => {
        const next = new Set(previous);
        next.delete(key);
        return next;
      });
    }
  };

  const handleDuplicateOnCanvas = async (
    type: CollectionCanvasItemType,
    referenceId: string
  ) => {
    const key = getCanvasItemKey(type, referenceId);

    if (addingCanvasItemKeys.has(key)) {
      return;
    }

    setAddingCanvasItemKeys((previous) => {
      const next = new Set(previous);
      next.add(key);
      return next;
    });

    try {
      await duplicateCanvasItem(workspaceId, type, referenceId);
    } catch (error) {
      console.error(`Failed to duplicate ${type} on canvas:`, error);
    } finally {
      setAddingCanvasItemKeys((previous) => {
        const next = new Set(previous);
        next.delete(key);
        return next;
      });
    }
  };

  const getDocumentName = (documentId: string) =>
    documents?.find((document) => document.id === documentId)?.name ??
    "Unknown document";

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "15rem",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  const totalItems =
    excerpts.length +
    highlights.length +
    notes.length +
    imageSnippets.length;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        width: "100%",
      }}
    >
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Research Collections
        </Typography>

        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          All your collected research from documents in this workspace.
        </Typography>
      </Box>

      {totalItems === 0 ? (
        <Alert severity="info">
          No research items collected yet. Start reading your PDFs and
          collecting excerpts, highlights, notes, and image snippets.
        </Alert>
      ) : (
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {totalItems} research items collected
        </Typography>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            sm: "repeat(4, minmax(0, 1fr))",
          },
          gap: "1rem",
        }}
      >
        {[
          { label: "Excerpts", count: excerpts.length },
          { label: "Highlights", count: highlights.length },
          { label: "Notes", count: notes.length },
          { label: "Image Snippets", count: imageSnippets.length },
        ].map((item) => (
          <Box
            key={item.label}
            sx={{
              p: "1rem",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: "0.75rem",
            }}
          >
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {item.label}
            </Typography>

            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {item.count}
            </Typography>
          </Box>
        ))}
      </Box>

      {excerpts.length > 0 && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Excerpts ({excerpts.length})
          </Typography>

          {excerpts.map((excerpt) => {
            const isEditing = editingExcerptId === excerpt.id;
            const isAdded = isAlreadyOnCanvas("excerpt", excerpt.id);
            const isAdding = addingCanvasItemKeys.has(
              getCanvasItemKey("excerpt", excerpt.id)
            );

            return (
              <Card key={excerpt.id} variant="outlined">
                <CardContent
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  {isEditing ? (
                    <TextField
                      fullWidth
                      multiline
                      minRows={3}
                      value={editedExcerptText}
                      onChange={(event) =>
                        setEditedExcerptText(event.target.value)
                      }
                      label="Excerpt text"
                      size="small"
                    />
                  ) : (
                    <Typography variant="body1">
                      {excerpt.selectedText}
                    </Typography>
                  )}

                  <Divider />

                  <CanvasItemActions
                    isAdded={isAdded}
                    isAdding={isAdding}
                    onAdd={() =>
                      handleAddToCanvas("excerpt", excerpt.id)
                    }
                    onDuplicate={() =>
                      handleDuplicateOnCanvas("excerpt", excerpt.id)
                    }
                  />

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.25rem",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        {getDocumentName(excerpt.documentId)}
                      </Typography>

                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        Page {excerpt.pageNumber}
                      </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      {isEditing ? (
                        <>
                          <IconButton
                            aria-label="Save excerpt"
                            disabled={!editedExcerptText.trim()}
                            onClick={async () => {
                              await updateExcerpt(
                                excerpt.id,
                                editedExcerptText
                              );
                              setEditingExcerptId(null);
                              setEditedExcerptText("");
                            }}
                            sx={{ color: "success.main" }}
                          >
                            <SaveIcon />
                          </IconButton>

                          <IconButton
                            aria-label="Cancel editing"
                            onClick={() => {
                              setEditingExcerptId(null);
                              setEditedExcerptText("");
                            }}
                            sx={{ color: "text.secondary" }}
                          >
                            <CloseIcon />
                          </IconButton>
                        </>
                      ) : (
                        <IconButton
                          aria-label="Edit excerpt"
                          onClick={() => {
                            setEditingExcerptId(excerpt.id);
                            setEditedExcerptText(excerpt.selectedText);
                          }}
                          sx={{ color: "text.secondary" }}
                        >
                          <EditIcon />
                        </IconButton>
                      )}

                      <IconButton
                        aria-label="Delete excerpt"
                        onClick={() => deleteExcerpt(excerpt.id)}
                        sx={{
                          color: "text.secondary",
                          "&:hover": { color: "error.main" },
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {highlights.length > 0 && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Highlights ({highlights.length})
          </Typography>

          {highlights.map((highlight) => {
            const isEditing = editingHighlightId === highlight.id;
            const isAdded = isAlreadyOnCanvas("highlight", highlight.id);
            const isAdding = addingCanvasItemKeys.has(
              getCanvasItemKey("highlight", highlight.id)
            );

            return (
              <Card key={highlight.id} variant="outlined">
                <CardContent
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  {isEditing ? (
                    <>
                      <TextField
                        fullWidth
                        multiline
                        minRows={2}
                        label="Highlighted text"
                        value={editedHighlightText}
                        onChange={(event) =>
                          setEditedHighlightText(event.target.value)
                        }
                        size="small"
                      />

                      <TextField
                        fullWidth
                        multiline
                        minRows={2}
                        label="Note"
                        value={editedHighlightNote}
                        onChange={(event) =>
                          setEditedHighlightNote(event.target.value)
                        }
                        size="small"
                      />
                    </>
                  ) : (
                    <>
                      <Box
                        sx={{
                          p: "0.75rem",
                          borderRadius: "0.5rem",
                          backgroundColor: highlight.color,
                        }}
                      >
                        <Typography variant="body1" sx={{ color: "#292524" }}>
                          {highlight.selectedText}
                        </Typography>
                      </Box>

                      {highlight.note && (
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {highlight.note}
                        </Typography>
                      )}
                    </>
                  )}

                  <Divider />

                  <CanvasItemActions
                    isAdded={isAdded}
                    isAdding={isAdding}
                    onAdd={() =>
                      handleAddToCanvas("highlight", highlight.id)
                    }
                    onDuplicate={() =>
                      handleDuplicateOnCanvas("highlight", highlight.id)
                    }
                  />

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.25rem",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        {getDocumentName(highlight.documentId)}
                      </Typography>

                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        Page {highlight.pageNumber}
                      </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      {isEditing ? (
                        <>
                          <IconButton
                            aria-label="Save highlight"
                            disabled={!editedHighlightText.trim()}
                            onClick={async () => {
                              await updateHighlight(highlight.id, {
                                selectedText: editedHighlightText,
                                note: editedHighlightNote,
                              });

                              setEditingHighlightId(null);
                              setEditedHighlightText("");
                              setEditedHighlightNote("");
                            }}
                            sx={{ color: "success.main" }}
                          >
                            <SaveIcon />
                          </IconButton>

                          <IconButton
                            aria-label="Cancel editing"
                            onClick={() => {
                              setEditingHighlightId(null);
                              setEditedHighlightText("");
                              setEditedHighlightNote("");
                            }}
                            sx={{ color: "text.secondary" }}
                          >
                            <CloseIcon />
                          </IconButton>
                        </>
                      ) : (
                        <IconButton
                          aria-label="Edit highlight"
                          onClick={() => {
                            setEditingHighlightId(highlight.id);
                            setEditedHighlightText(highlight.selectedText);
                            setEditedHighlightNote(highlight.note);
                          }}
                          sx={{ color: "text.secondary" }}
                        >
                          <EditIcon />
                        </IconButton>
                      )}

                      <IconButton
                        aria-label="Delete highlight"
                        onClick={() => deleteHighlight(highlight.id)}
                        sx={{
                          color: "text.secondary",
                          "&:hover": { color: "error.main" },
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {notes.length > 0 && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Notes ({notes.length})
          </Typography>

          {notes.map((note) => {
            const isEditing = editingNoteId === note.id;
            const isAdded = isAlreadyOnCanvas("note", note.id);
            const isAdding = addingCanvasItemKeys.has(
              getCanvasItemKey("note", note.id)
            );

            return (
              <Card key={note.id} variant="outlined">
                <CardContent
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  {isEditing ? (
                    <>
                      <TextField
                        fullWidth
                        size="small"
                        label="Note title"
                        value={editedNoteTitle}
                        onChange={(event) =>
                          setEditedNoteTitle(event.target.value)
                        }
                      />

                      <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        label="Note content"
                        value={editedNoteContent}
                        onChange={(event) =>
                          setEditedNoteContent(event.target.value)
                        }
                      />
                    </>
                  ) : (
                    <>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {note.title}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {note.content || "No content added yet."}
                      </Typography>
                    </>
                  )}

                  <Divider />

                  <CanvasItemActions
                    isAdded={isAdded}
                    isAdding={isAdding}
                    onAdd={() => handleAddToCanvas("note", note.id)}
                    onDuplicate={() =>
                      handleDuplicateOnCanvas("note", note.id)
                    }
                  />

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.25rem",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        {note.documentId
                          ? getDocumentName(note.documentId)
                          : "Workspace note"}
                      </Typography>

                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        Updated {new Date(note.updatedAt).toLocaleDateString()}
                      </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      {isEditing ? (
                        <>
                          <IconButton
                            aria-label="Save note"
                            disabled={!editedNoteTitle.trim()}
                            onClick={async () => {
                              await updateNote(note.id, {
                                title: editedNoteTitle,
                                content: editedNoteContent,
                              });

                              setEditingNoteId(null);
                              setEditedNoteTitle("");
                              setEditedNoteContent("");
                            }}
                            sx={{ color: "success.main" }}
                          >
                            <SaveIcon />
                          </IconButton>

                          <IconButton
                            aria-label="Cancel editing"
                            onClick={() => {
                              setEditingNoteId(null);
                              setEditedNoteTitle("");
                              setEditedNoteContent("");
                            }}
                            sx={{ color: "text.secondary" }}
                          >
                            <CloseIcon />
                          </IconButton>
                        </>
                      ) : (
                        <IconButton
                          aria-label="Edit note"
                          onClick={() => {
                            setEditingNoteId(note.id);
                            setEditedNoteTitle(note.title);
                            setEditedNoteContent(note.content);
                          }}
                          sx={{ color: "text.secondary" }}
                        >
                          <EditIcon />
                        </IconButton>
                      )}

                      <IconButton
                        aria-label="Delete note"
                        onClick={() => deleteNote(note.id)}
                        sx={{
                          color: "text.secondary",
                          "&:hover": { color: "error.main" },
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {imageSnippets.length > 0 && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Image Snippets ({imageSnippets.length})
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
            {imageSnippets.map((snippet) => {
              const isAdded = isAlreadyOnCanvas(
                "imageSnippet",
                snippet.id
              );
              const isAdding = addingCanvasItemKeys.has(
                getCanvasItemKey("imageSnippet", snippet.id)
              );

              return (
                <Card key={snippet.id} variant="outlined">
                  <CardContent
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.75rem",
                    }}
                  >
                    <ImageSnippetPreview
                      image={snippet.image}
                      alt={`Image snippet from ${snippet.documentName}, page ${snippet.pageNumber}`}
                    />

                    <CanvasItemActions
                      isAdded={isAdded}
                      isAdding={isAdding}
                      onAdd={() =>
                        handleAddToCanvas("imageSnippet", snippet.id)
                      }
                      onDuplicate={() =>
                        handleDuplicateOnCanvas("imageSnippet", snippet.id)
                      }
                    />

                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {snippet.documentName}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        Page {snippet.pageNumber}
                      </Typography>

                      <IconButton
                        aria-label="Delete image snippet"
                        onClick={() => deleteImageSnippet(snippet.id)}
                        sx={{
                          color: "text.secondary",
                          "&:hover": {
                            color: "error.main",
                          },
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </Box>
      )}
    </Box>
  );
}
