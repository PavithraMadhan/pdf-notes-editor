"use client";

import { useCallback } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import {
  deleteExcerpt,
  getExcerptsByWorkspace,
} from "@/lib/storage/excerptStorage";

export function useExcerpts(workspaceId: string) {
  const excerpts = useLiveQuery(
    () => getExcerptsByWorkspace(workspaceId),
    [workspaceId],
    []
  );

  const remove = useCallback(async (excerptId: string) => {
    await deleteExcerpt(excerptId);
  }, []);

  return {
    excerpts,
    loading: excerpts === undefined,
    remove,
  };
}
