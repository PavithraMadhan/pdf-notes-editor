
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useState } from "react";

import {
  createWorkspace,
  deleteWorkspace,
  getAllWorkspaces,
  updateWorkspace,
} from "@/lib/storage/workspaceStorage";

import { db } from "@/lib/db";
import type { Workspace } from "@/lib/db";

async function getWorkspacesWithDocumentCounts() {
  const workspaces = await getAllWorkspaces();

  return Promise.all(
    workspaces.map(async (workspace) => {
      const documentCount = await db.documents
        .where("workspaceId")
        .equals(workspace.id)
        .count();

      return {
        ...workspace,
        documentCount,
      };
    })
  );
}

export function useWorkspaces() {
  const [error, setError] = useState<string | null>(null);

  const workspaces = useLiveQuery(
    () => getWorkspacesWithDocumentCounts(),
    [],
    undefined
  );

  const loading = workspaces === undefined;

  const create = useCallback(
    async (name: string, description: string = "") => {
      try {
        setError(null);
        return await createWorkspace(name, description);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to create workspace.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const update = useCallback(
    async (
      id: string,
      updates: Partial<Pick<Workspace, "name" | "description">>
    ) => {
      try {
        setError(null);
        await updateWorkspace(id, updates);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to update workspace.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      setError(null);
      await deleteWorkspace(id);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete workspace.";

      setError(message);
      throw err;
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      return await getWorkspacesWithDocumentCounts();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load workspaces.";

      setError(message);
      throw err;
    }
  }, []);

  return {
    workspaces: workspaces ?? [],
    loading,
    error,
    create,
    update,
    remove,
    refresh,
  };
}
