
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useState } from "react";

import {
  createFolder,
  deleteFolder,
  getFoldersByWorkspace,
  getRootFolders,
  getSubfolders,
  moveFolder,
  renameFolder,
} from "@/lib/storage/folderStorage";

export function useFolders(workspaceId: string) {
  const [error, setError] = useState<string | null>(null);

  const folders = useLiveQuery(
    () => getFoldersByWorkspace(workspaceId),
    [workspaceId],
    []
  );

  const rootFolders = useLiveQuery(
    () => getRootFolders(workspaceId),
    [workspaceId],
    []
  );

  const loading = folders === undefined || rootFolders === undefined;

  const getChildren = useCallback(
    async (parentFolderId: string) => {
      try {
        setError(null);
        return await getSubfolders(parentFolderId);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load subfolders.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const create = useCallback(
    async (name: string, parentFolderId: string | null = null) => {
      try {
        setError(null);
        return await createFolder(workspaceId, name, parentFolderId);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to create folder.";

        setError(message);
        throw err;
      }
    },
    [workspaceId]
  );

  const rename = useCallback(
    async (folderId: string, newName: string) => {
      try {
        setError(null);
        await renameFolder(folderId, newName);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to rename folder.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const move = useCallback(
    async (folderId: string, newParentFolderId: string | null) => {
      try {
        setError(null);
        await moveFolder(folderId, newParentFolderId);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to move folder.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const remove = useCallback(async (folderId: string) => {
    try {
      setError(null);
      await deleteFolder(folderId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete folder.";

      setError(message);
      throw err;
    }
  }, []);

  return {
    folders,
    rootFolders,
    loading,
    error,
    getChildren,
    create,
    rename,
    move,
    remove,
  };
}
