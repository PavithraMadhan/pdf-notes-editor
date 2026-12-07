
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useState } from "react";

import {
  createHighlight,
  deleteHighlight,
  getHighlightsByWorkspace,
  getHighlightsByDocument,
  getHighlightsByPage,
  getHighlightById,
  updateHighlight,
  HIGHLIGHT_COLORS,
} from "@/lib/storage/highlightStorage";

import type { Highlight, HighlightRect } from "@/lib/db";

export function useHighlights(workspaceId: string) {
  const [error, setError] = useState<string | null>(null);

  const highlights = useLiveQuery(
    () => getHighlightsByWorkspace(workspaceId),
    [workspaceId],
    []
  );

  const loading = highlights === undefined;

  const create = useCallback(
    async (
      documentId: string,
      pageNumber: number,
      selectedText: string,
      color: string = HIGHLIGHT_COLORS[0],
      note: string = "",
      position?: HighlightRect[]
    ) => {
      try {
        setError(null);

        return await createHighlight(
          workspaceId,
          documentId,
          pageNumber,
          selectedText,
          color,
          note,
          position
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to create highlight.";

        setError(message);
        throw err;
      }
    },
    [workspaceId]
  );

  const update = useCallback(
    async (
      highlightId: string,
      updates: Partial<Pick<Highlight, "note" | "color">>
    ) => {
      try {
        setError(null);
        await updateHighlight(highlightId, updates);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to update highlight.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const remove = useCallback(async (highlightId: string) => {
    try {
      setError(null);
      await deleteHighlight(highlightId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete highlight.";

      setError(message);
      throw err;
    }
  }, []);

  const getByDocument = useCallback(async (documentId: string) => {
    try {
      setError(null);
      return await getHighlightsByDocument(documentId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load document highlights.";

      setError(message);
      throw err;
    }
  }, []);

  const getByPage = useCallback(
    async (documentId: string, pageNumber: number) => {
      try {
        setError(null);
        return await getHighlightsByPage(documentId, pageNumber);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load page highlights.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const getById = useCallback(async (highlightId: string) => {
    try {
      setError(null);
      return await getHighlightById(highlightId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to retrieve highlight.";

      setError(message);
      throw err;
    }
  }, []);

  return {
    highlights,
    loading,
    error,
    colors: HIGHLIGHT_COLORS,
    create,
    update,
    remove,
    getByDocument,
    getByPage,
    getById,
  };
}
