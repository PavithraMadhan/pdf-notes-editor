"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useState } from "react";

import {
  createImageSnippet,
  getImageSnippetsByWorkspace,
  deleteImageSnippet,
} from "@/lib/storage/imageSnippetStorage";

import type { ImageSnippet } from "@/lib/db";

export function useImageSnippets(workspaceId: string) {
  const [error, setError] = useState<string | null>(null);

  const snippets = useLiveQuery(
    () => getImageSnippetsByWorkspace(workspaceId),
    [workspaceId],
    []
  );

  const create = useCallback(
    async (
      documentId: string,
      documentName: string,
      pageNumber: number,
      image: Blob
    ) => {
      try {
        setError(null);

        return await createImageSnippet(
          workspaceId,
          documentId,
          documentName,
          pageNumber,
          image
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to save image snippet.";

        setError(message);
        throw err;
      }
    },
    [workspaceId]
  );

  const remove = useCallback(async (id: string) => {
    try {
      setError(null);
      await deleteImageSnippet(id);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete image snippet.";

      setError(message);
      throw err;
    }
  }, []);

  return {
    snippets: (snippets ?? []) as ImageSnippet[],
    create,
    remove,
    error,
  };
}
