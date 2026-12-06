
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useState } from "react";

import {
  createNote,
  deleteNote,
  getNotesByWorkspace,
  getNotesByDocument,
  getNoteById,
  updateNote,
} from "@/lib/storage/noteStorage";

import type { Note } from "@/lib/db";

export function useNotes(workspaceId: string) {
  const [error, setError] = useState<string | null>(null);

  const notes = useLiveQuery(
    () => getNotesByWorkspace(workspaceId),
    [workspaceId],
    []
  );

  const loading = notes === undefined;

  const create = useCallback(
    async (
      title: string,
      content: string = "",
      documentId: string | null = null
    ) => {
      try {
        setError(null);

        return await createNote(
          workspaceId,
          title,
          content,
          documentId
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to create note.";

        setError(message);
        throw err;
      }
    },
    [workspaceId]
  );

  const update = useCallback(
    async (
      noteId: string,
      updates: Partial<Pick<Note, "title" | "content">>
    ) => {
      try {
        setError(null);
        await updateNote(noteId, updates);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to update note.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const remove = useCallback(async (noteId: string) => {
    try {
      setError(null);
      await deleteNote(noteId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete note.";

      setError(message);
      throw err;
    }
  }, []);

  const getByDocument = useCallback(async (documentId: string) => {
    try {
      setError(null);
      return await getNotesByDocument(documentId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load document notes.";

      setError(message);
      throw err;
    }
  }, []);

  const getById = useCallback(async (noteId: string) => {
    try {
      setError(null);
      return await getNoteById(noteId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to retrieve note.";

      setError(message);
      throw err;
    }
  }, []);

  return {
    notes,
    loading,
    error,
    create,
    update,
    remove,
    getByDocument,
    getById,
  };
}
