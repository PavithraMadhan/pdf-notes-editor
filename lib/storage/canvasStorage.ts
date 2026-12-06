
import {
  db,
  type CanvasItem,
  type CanvasConnection,
} from "@/lib/db";
import { generateId } from "@/lib/utils/idUtils";

type CanvasItemType = CanvasItem["type"];

async function validateReference(
  workspaceId: string,
  type: CanvasItemType,
  referenceId: string
): Promise<void> {
  let belongsToWorkspace = false;

  switch (type) {
    case "document": {
      const document = await db.documents.get(referenceId);
      belongsToWorkspace = document?.workspaceId === workspaceId;
      break;
    }

    case "note": {
      const note = await db.notes.get(referenceId);
      belongsToWorkspace = note?.workspaceId === workspaceId;
      break;
    }

    case "highlight": {
      const highlight = await db.highlights.get(referenceId);
      belongsToWorkspace = highlight?.workspaceId === workspaceId;
      break;
    }
  }

  if (!belongsToWorkspace) {
    throw new Error("Referenced item not found in this workspace.");
  }
}

export async function addCanvasItem(
  workspaceId: string,
  type: CanvasItemType,
  referenceId: string,
  positionX: number = 0,
  positionY: number = 0
): Promise<CanvasItem> {
  if (!Number.isFinite(positionX) || !Number.isFinite(positionY)) {
    throw new Error("Invalid canvas position.");
  }

  const workspace = await db.workspaces.get(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found.");
  }

  await validateReference(workspaceId, type, referenceId);

  const existingItem = await db.canvasItems
    .where("[workspaceId+type+referenceId]")
    .equals([workspaceId, type, referenceId])
    .first();

  if (existingItem) {
    throw new Error("This item is already on the canvas.");
  }

  const now = new Date().toISOString();

  const item: CanvasItem = {
    id: generateId(),
    workspaceId,
    type,
    referenceId,
    positionX,
    positionY,
    createdAt: now,
    updatedAt: now,
  };

  await db.canvasItems.add(item);

  return item;
}

export async function getCanvasItems(
  workspaceId: string
): Promise<CanvasItem[]> {
  return db.canvasItems
    .where("workspaceId")
    .equals(workspaceId)
    .toArray();
}

export async function getCanvasItemById(
  itemId: string
): Promise<CanvasItem | undefined> {
  return db.canvasItems.get(itemId);
}

export async function updateCanvasItemPosition(
  itemId: string,
  positionX: number,
  positionY: number
): Promise<void> {
  if (!Number.isFinite(positionX) || !Number.isFinite(positionY)) {
    throw new Error("Invalid canvas position.");
  }

  const item = await db.canvasItems.get(itemId);

  if (!item) {
    throw new Error("Canvas item not found.");
  }

  await db.canvasItems.update(itemId, {
    positionX,
    positionY,
    updatedAt: new Date().toISOString(),
  });
}

export async function removeCanvasItem(itemId: string): Promise<void> {
  await db.transaction(
    "rw",
    [db.canvasItems, db.canvasConnections],
    async () => {
      const item = await db.canvasItems.get(itemId);

      if (!item) {
        throw new Error("Canvas item not found.");
      }

      await db.canvasConnections
        .where("sourceId")
        .equals(itemId)
        .delete();

      await db.canvasConnections
        .where("targetId")
        .equals(itemId)
        .delete();

      await db.canvasItems.delete(itemId);
    }
  );
}

export async function createCanvasConnection(
  workspaceId: string,
  sourceId: string,
  targetId: string
): Promise<CanvasConnection> {
  if (sourceId === targetId) {
    throw new Error("An item cannot be connected to itself.");
  }

  const source = await db.canvasItems.get(sourceId);
  const target = await db.canvasItems.get(targetId);

  if (
    !source ||
    !target ||
    source.workspaceId !== workspaceId ||
    target.workspaceId !== workspaceId
  ) {
    throw new Error("Both canvas items must belong to this workspace.");
  }

  const existingConnection = await db.canvasConnections
    .where("[sourceId+targetId]")
    .equals([sourceId, targetId])
    .first();

  if (existingConnection) {
    throw new Error("These items are already connected.");
  }

  const connection: CanvasConnection = {
    id: generateId(),
    workspaceId,
    sourceId,
    targetId,
    createdAt: new Date().toISOString(),
  };

  await db.canvasConnections.add(connection);

  return connection;
}

export async function getCanvasConnections(
  workspaceId: string
): Promise<CanvasConnection[]> {
  return db.canvasConnections
    .where("workspaceId")
    .equals(workspaceId)
    .toArray();
}

export async function deleteCanvasConnection(
  connectionId: string
): Promise<void> {
  const connection = await db.canvasConnections.get(connectionId);

  if (!connection) {
    throw new Error("Canvas connection not found.");
  }

  await db.canvasConnections.delete(connectionId);
}
