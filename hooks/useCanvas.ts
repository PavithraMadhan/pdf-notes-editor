
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useState } from "react";

import {
  addCanvasItem,
  createCanvasConnection,
  deleteCanvasConnection,
  getCanvasConnections,
  getCanvasItems,
  getCanvasItemById,
  removeCanvasItem,
  updateCanvasItemPosition,
} from "@/lib/storage/canvasStorage";

import type { CanvasItem } from "@/lib/db";

export function useCanvas(workspaceId: string) {
  const [error, setError] = useState<string | null>(null);

  const items = useLiveQuery(
    () => getCanvasItems(workspaceId),
    [workspaceId],
    []
  );

  const connections = useLiveQuery(
    () => getCanvasConnections(workspaceId),
    [workspaceId],
    []
  );

  const loading = items === undefined || connections === undefined;

  const add = useCallback(
    async (
      type: CanvasItem["type"],
      referenceId: string,
      positionX: number = 0,
      positionY: number = 0
    ) => {
      try {
        setError(null);

        return await addCanvasItem(
          workspaceId,
          type,
          referenceId,
          positionX,
          positionY
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to add item to canvas.";

        setError(message);
        throw err;
      }
    },
    [workspaceId]
  );

  const move = useCallback(
    async (itemId: string, positionX: number, positionY: number) => {
      try {
        setError(null);

        await updateCanvasItemPosition(
          itemId,
          positionX,
          positionY
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to move canvas item.";

        setError(message);
        throw err;
      }
    },
    []
  );

  const remove = useCallback(async (itemId: string) => {
    try {
      setError(null);
      await removeCanvasItem(itemId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to remove canvas item.";

      setError(message);
      throw err;
    }
  }, []);

  const connect = useCallback(
    async (sourceId: string, targetId: string) => {
      try {
        setError(null);

        return await createCanvasConnection(
          workspaceId,
          sourceId,
          targetId
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to connect canvas items.";

        setError(message);
        throw err;
      }
    },
    [workspaceId]
  );

  const disconnect = useCallback(async (connectionId: string) => {
    try {
      setError(null);
      await deleteCanvasConnection(connectionId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to remove canvas connection.";

      setError(message);
      throw err;
    }
  }, []);

  const getById = useCallback(async (itemId: string) => {
    try {
      setError(null);
      return await getCanvasItemById(itemId);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to retrieve canvas item.";

      setError(message);
      throw err;
    }
  }, []);

  return {
    items,
    connections,
    loading,
    error,
    add,
    move,
    remove,
    connect,
    disconnect,
    getById,
  };
}
