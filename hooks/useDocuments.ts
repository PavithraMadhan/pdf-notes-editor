
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useState } from "react";

import {
  uploadDocument,
  deleteDocument,
  getDocumentsByWorkspace,
  getDocumentsByFolder,
  getDocumentById,
  moveDocument,
  renameDocument,
} from "@/lib/storage/documentStorage";

import { db } from "@/lib/db";

export function useDocuments(workspaceId: string) {
  const [error, setError] = useState<string | null>(null);

  const documents = useLiveQuery(
    () => getDocumentsByWorkspace(workspaceId),
    [workspaceId],
    []
  );

  const loading = documents === undefined;

  const getByFolder = useCallback(
    async (folderId: string) => {
      try {
        setError(null);
        return await getDocumentsByFolder(folderId);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load documents.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const getById = useCallback(async (documentId: string) => {
    try {
      setError(null);
      return await getDocumentById(documentId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to retrieve document.";

      setError(message);
      throw err;
    }
  }, []);

  const upload = useCallback(
    async (file: File, folderId: string | null = null) => {
      try {
        setError(null);
        return await uploadDocument(file, workspaceId, folderId);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to upload document.";

        setError(message);
        throw err;
      }
    },
    [workspaceId]
  );

  const rename = useCallback(
    async (documentId: string, newName: string) => {
      try {
        setError(null);
        await renameDocument(documentId, newName);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to rename document.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const move = useCallback(
    async (documentId: string, folderId: string | null) => {
      try {
        setError(null);
        await moveDocument(documentId, folderId);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to move document.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const remove = useCallback(async (documentId: string) => {
    try {
      setError(null);
      await deleteDocument(documentId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete document.";

      setError(message);
      throw err;
    }
  }, []);

  const getRootDocuments = useCallback(async () => {
    try {
      setError(null);

      return await db.documents
        .where("workspaceId")
        .equals(workspaceId)
        .filter((document) => document.folderId === null)
        .toArray();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load root documents.";

      setError(message);
      throw err;
    }
  }, [workspaceId]);

  return {
    documents,
    loading,
    error,
    upload,
    getByFolder,
    getById,
    getRootDocuments,
    rename,
    move,
    remove,
  };
}
