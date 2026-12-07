
import {
  db,
  type CanvasItem,
  type CanvasText,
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

    case "excerpt": {
      const excerpt = await db.excerpts.get(referenceId);
      belongsToWorkspace = excerpt?.workspaceId === workspaceId;
      break;
    }

    case "imageSnippet": {
      const imageSnippet = await db.imageSnippets.get(referenceId);
      belongsToWorkspace = imageSnippet?.workspaceId === workspaceId;
      break;
    }
  }

  if (!belongsToWorkspace) {
    throw new Error("Referenced item not found in this workspace.");
  }
}

async function createCanvasItem(
  workspaceId: string,
  type: CanvasItemType,
  referenceId: string,
  positionX: number,
  positionY: number,
  allowDuplicate: boolean
): Promise<CanvasItem> {
  if (!Number.isFinite(positionX) || !Number.isFinite(positionY)) {
    throw new Error("Invalid canvas position.");
  }

  const workspace = await db.workspaces.get(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found.");
  }

  await validateReference(workspaceId, type, referenceId);

  if (!allowDuplicate) {
    const existingItem = await db.canvasItems
      .where("[workspaceId+type+referenceId]")
      .equals([workspaceId, type, referenceId])
      .first();

    if (existingItem) {
      throw new Error("This item is already on the canvas.");
    }
  }

  const [itemCount, textCount] = await Promise.all([
    db.canvasItems.where("workspaceId").equals(workspaceId).count(),
    db.canvasTexts.where("workspaceId").equals(workspaceId).count(),
  ]);

  const totalCount = itemCount + textCount;
  const useDefaultPosition = positionX === 0 && positionY === 0;

  const initialX = useDefaultPosition
    ? 24 + (totalCount % 3) * 320
    : positionX;

  const initialY = useDefaultPosition
    ? 24 + Math.floor(totalCount / 3) * 300
    : positionY;

  const now = new Date().toISOString();

  const item: CanvasItem = {
    id: generateId(),
    workspaceId,
    type,
    referenceId,
    positionX: initialX,
    positionY: initialY,
    createdAt: now,
    updatedAt: now,
  };

  await db.canvasItems.add(item);

  return item;
}

export async function addCanvasItem(
  workspaceId: string,
  type: CanvasItemType,
  referenceId: string,
  positionX: number = 0,
  positionY: number = 0
): Promise<CanvasItem> {
  return createCanvasItem(
    workspaceId,
    type,
    referenceId,
    positionX,
    positionY,
    false
  );
}

export async function duplicateCanvasItem(
  workspaceId: string,
  type: CanvasItemType,
  referenceId: string
): Promise<CanvasItem> {
  return createCanvasItem(
    workspaceId,
    type,
    referenceId,
    0,
    0,
    true
  );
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

// Canvas text storage

export async function createCanvasText(
  workspaceId: string,
  content: string,
  positionX: number = 24,
  positionY: number = 24
): Promise<CanvasText> {
  const trimmedContent = content.trim();

  if (!trimmedContent) {
    throw new Error("Canvas text cannot be empty.");
  }

  if (!Number.isFinite(positionX) || !Number.isFinite(positionY)) {
    throw new Error("Invalid canvas position.");
  }

  const workspace = await db.workspaces.get(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found.");
  }

  const now = new Date().toISOString();

  const canvasText: CanvasText = {
    id: generateId(),
    workspaceId,
    content: trimmedContent,
    positionX,
    positionY,
    createdAt: now,
    updatedAt: now,
  };

  await db.canvasTexts.add(canvasText);

  return canvasText;
}

export async function getCanvasTexts(
  workspaceId: string
): Promise<CanvasText[]> {
  return db.canvasTexts
    .where("workspaceId")
    .equals(workspaceId)
    .toArray();
}

export async function updateCanvasText(
  textId: string,
  content: string
): Promise<void> {
  const trimmedContent = content.trim();

  if (!trimmedContent) {
    throw new Error("Canvas text cannot be empty.");
  }

  const canvasText = await db.canvasTexts.get(textId);

  if (!canvasText) {
    throw new Error("Canvas text not found.");
  }

  await db.canvasTexts.update(textId, {
    content: trimmedContent,
    updatedAt: new Date().toISOString(),
  });
}

export async function updateCanvasTextPosition(
  textId: string,
  positionX: number,
  positionY: number
): Promise<void> {
  if (!Number.isFinite(positionX) || !Number.isFinite(positionY)) {
    throw new Error("Invalid canvas position.");
  }

  const canvasText = await db.canvasTexts.get(textId);

  if (!canvasText) {
    throw new Error("Canvas text not found.");
  }

  await db.canvasTexts.update(textId, {
    positionX,
    positionY,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteCanvasText(textId: string): Promise<void> {
  await db.transaction(
    "rw",
    [db.canvasTexts, db.canvasConnections],
    async () => {
      const canvasText = await db.canvasTexts.get(textId);

      if (!canvasText) {
        throw new Error("Canvas text not found.");
      }

      await db.canvasConnections
        .where("sourceId")
        .equals(textId)
        .delete();

      await db.canvasConnections
        .where("targetId")
        .equals(textId)
        .delete();

      await db.canvasTexts.delete(textId);
    }
  );
}

// Canvas connections

export async function createCanvasConnection(
  workspaceId: string,
  sourceId: string,
  targetId: string
): Promise<CanvasConnection> {
  if (sourceId === targetId) {
    throw new Error("An item cannot be connected to itself.");
  }

  const [sourceItem, targetItem, sourceText, targetText] =
    await Promise.all([
      db.canvasItems.get(sourceId),
      db.canvasItems.get(targetId),
      db.canvasTexts.get(sourceId),
      db.canvasTexts.get(targetId),
    ]);

  const source =
    sourceItem?.workspaceId === workspaceId
      ? sourceItem
      : sourceText?.workspaceId === workspaceId
        ? sourceText
        : undefined;

  const target =
    targetItem?.workspaceId === workspaceId
      ? targetItem
      : targetText?.workspaceId === workspaceId
        ? targetText
        : undefined;

  if (!source || !target) {
    throw new Error("Both endpoints must belong to this workspace.");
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
