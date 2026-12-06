
import { db, type Folder } from "@/lib/db";
import { generateId } from "@/lib/utils/idUtils";

export async function createFolder(
  workspaceId: string,
  name: string,
  parentFolderId: string | null = null
): Promise<Folder> {
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("Folder name cannot be empty.");
  }

  const workspace = await db.workspaces.get(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found.");
  }

  if (parentFolderId) {
    const parentFolder = await db.folders.get(parentFolderId);

    if (!parentFolder || parentFolder.workspaceId !== workspaceId) {
      throw new Error("Parent folder not found in this workspace.");
    }
  }

  const now = new Date().toISOString();

  const folder: Folder = {
    id: generateId(),
    workspaceId,
    name: trimmedName,
    parentFolderId,
    createdAt: now,
    updatedAt: now,
  };

  await db.folders.add(folder);

  return folder;
}

export async function getFoldersByWorkspace(
  workspaceId: string
): Promise<Folder[]> {
  return db.folders
    .where("workspaceId")
    .equals(workspaceId)
    .toArray();
}

export async function getSubfolders(
  parentFolderId: string
): Promise<Folder[]> {
  return db.folders
    .where("parentFolderId")
    .equals(parentFolderId)
    .toArray();
}

export async function getRootFolders(
  workspaceId: string
): Promise<Folder[]> {
  return db.folders
    .where("workspaceId")
    .equals(workspaceId)
    .filter((folder) => folder.parentFolderId === null)
    .toArray();
}

export async function getFolderById(
  folderId: string
): Promise<Folder | undefined> {
  return db.folders.get(folderId);
}

export async function renameFolder(
  folderId: string,
  newName: string
): Promise<void> {
  const trimmedName = newName.trim();

  if (!trimmedName) {
    throw new Error("Folder name cannot be empty.");
  }

  const folder = await db.folders.get(folderId);

  if (!folder) {
    throw new Error("Folder not found.");
  }

  await db.folders.update(folderId, {
    name: trimmedName,
    updatedAt: new Date().toISOString(),
  });
}

export async function moveFolder(
  folderId: string,
  newParentFolderId: string | null
): Promise<void> {
  const folder = await db.folders.get(folderId);

  if (!folder) {
    throw new Error("Folder not found.");
  }

  if (newParentFolderId === folderId) {
    throw new Error("A folder cannot be moved into itself.");
  }

  if (newParentFolderId) {
    const newParent = await db.folders.get(newParentFolderId);

    if (!newParent || newParent.workspaceId !== folder.workspaceId) {
      throw new Error("Destination folder not found in this workspace.");
    }

    let current: Folder | undefined = newParent;

    while (current) {
      if (current.id === folderId) {
        throw new Error("A folder cannot be moved into its own subfolder.");
      }

      current = current.parentFolderId
        ? await db.folders.get(current.parentFolderId)
        : undefined;
    }
  }

  await db.folders.update(folderId, {
    parentFolderId: newParentFolderId,
    updatedAt: new Date().toISOString(),
  });
}


export async function deleteFolder(folderId: string): Promise<void> {
  await db.transaction(
    "rw",
    [
      db.folders,
      db.documents,
      db.notes,
      db.highlights,
      db.canvasItems,
      db.canvasConnections,
    ],
    async () => {
      const folder = await db.folders.get(folderId);

      if (!folder) {
        throw new Error("Folder not found.");
      }

      const foldersToDelete: string[] = [folderId];

      // Collect the folder and all its nested folders.
      for (let index = 0; index < foldersToDelete.length; index++) {
        const childFolders = await db.folders
          .where("parentFolderId")
          .equals(foldersToDelete[index])
          .toArray();

        foldersToDelete.push(
          ...childFolders.map((child) => child.id)
        );
      }

      // Find all documents contained in these folders.
      const documents = await db.documents
        .where("folderId")
        .anyOf(foldersToDelete)
        .toArray();

      const documentIds = documents.map((document) => document.id);

      if (documentIds.length > 0) {
        // Find canvas items referencing these documents.
        const documentCanvasItems = await db.canvasItems
          .where("referenceId")
          .anyOf(documentIds)
          .filter((item) => item.type === "document")
          .toArray();

        // Find highlights belonging to these documents.
        const highlights = await db.highlights
          .where("documentId")
          .anyOf(documentIds)
          .toArray();

        const highlightIds = highlights.map(
          (highlight) => highlight.id
        );

        // Find canvas items referencing those highlights.
        const highlightCanvasItems = await db.canvasItems
          .where("referenceId")
          .anyOf(highlightIds)
          .filter((item) => item.type === "highlight")
          .toArray();

        const canvasItemIds = [
          ...documentCanvasItems,
          ...highlightCanvasItems,
        ].map((item) => item.id);

        // Delete PDF-linked notes and highlights.
        await db.notes
          .where("documentId")
          .anyOf(documentIds)
          .delete();

        await db.highlights
          .where("documentId")
          .anyOf(documentIds)
          .delete();

        // Delete connections involving the affected canvas items.
        if (canvasItemIds.length > 0) {
          await db.canvasConnections
            .where("sourceId")
            .anyOf(canvasItemIds)
            .delete();

          await db.canvasConnections
            .where("targetId")
            .anyOf(canvasItemIds)
            .delete();

          await db.canvasItems.bulkDelete(canvasItemIds);
        }

        // Delete the PDFs.
        await db.documents.bulkDelete(documentIds);
      }

      // Delete all folders, including nested folders.
      await db.folders.bulkDelete(foldersToDelete);
    }
  );
}

