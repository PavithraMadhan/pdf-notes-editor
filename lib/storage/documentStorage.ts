
import { db, type Document } from "@/lib/db";
import { generateId } from "@/lib/utils/idUtils";

import { validatePdfFile } from "@/lib/utils/fileUtils";

function validatePdf(file: File): void {
  const error = validatePdfFile(file);

  if (error) {
    throw new Error(error);
  }
}

export async function uploadDocument(
  file: File,
  workspaceId: string,
  folderId: string | null = null
): Promise<Document> {
  validatePdf(file);

  console.log("Checking workspace ID:", workspaceId);
  console.log("Stored workspaces:", await db.workspaces.toArray());

  const workspace = await db.workspaces.get(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found.");
  }

  if (folderId) {
    const folder = await db.folders.get(folderId);

    if (!folder || folder.workspaceId !== workspaceId) {
      throw new Error("Folder not found in this workspace.");
    }
  }

  const now = new Date().toISOString();

  const document: Document = {
    id: generateId(),
    workspaceId,
    folderId,
    name: file.name,
    file,
    fileSize: file.size,
    pageCount: null,
    createdAt: now,
    updatedAt: now,
  };

  await db.documents.add(document);

  return document;
}

export async function getDocumentsByWorkspace(
  workspaceId: string
): Promise<Document[]> {
  return db.documents
    .where("workspaceId")
    .equals(workspaceId)
    .reverse()
    .sortBy("createdAt");
}

export async function getDocumentsByFolder(
  folderId: string
): Promise<Document[]> {
  return db.documents
    .where("folderId")
    .equals(folderId)
    .toArray();
}

export async function getRootDocuments(
  workspaceId: string
): Promise<Document[]> {
  return db.documents
    .where("workspaceId")
    .equals(workspaceId)
    .filter((document) => document.folderId === null)
    .toArray();
}


export async function getDocumentById(documentId: string) {
  if (!documentId || typeof documentId !== "string") {
    throw new Error("A valid document ID is required.");
  }

  return db.documents.get(documentId);
}


export async function renameDocument(
  documentId: string,
  newName: string
): Promise<void> {
  const trimmedName = newName.trim();

  if (!trimmedName) {
    throw new Error("Document name cannot be empty.");
  }

  const document = await db.documents.get(documentId);

  if (!document) {
    throw new Error("Document not found.");
  }

  if (!trimmedName.toLowerCase().endsWith(".pdf")) {
    throw new Error("Document name must end with .pdf.");
  }

  await db.documents.update(documentId, {
    name: trimmedName,
    updatedAt: new Date().toISOString(),
  });
}

export async function moveDocument(
  documentId: string,
  newFolderId: string | null
): Promise<void> {
  const document = await db.documents.get(documentId);

  if (!document) {
    throw new Error("Document not found.");
  }

  if (newFolderId) {
    const folder = await db.folders.get(newFolderId);

    if (!folder || folder.workspaceId !== document.workspaceId) {
      throw new Error("Destination folder not found in this workspace.");
    }
  }

  await db.documents.update(documentId, {
    folderId: newFolderId,
    updatedAt: new Date().toISOString(),
  });
}

export async function updateDocumentPageCount(
  documentId: string,
  pageCount: number
): Promise<void> {
  if (!Number.isInteger(pageCount) || pageCount < 1) {
    throw new Error("Invalid PDF page count.");
  }

  await db.documents.update(documentId, {
    pageCount,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteDocument(
  documentId: string
): Promise<void> {
  await db.transaction(
    "rw",
    [
      db.documents,
      db.notes,
      db.highlights,
      db.canvasItems,
      db.canvasConnections,
    ],
    async () => {
      const document = await db.documents.get(documentId);

      if (!document) {
        throw new Error("Document not found.");
      }

      const linkedCanvasItems = await db.canvasItems
        .where("referenceId")
        .equals(documentId)
        .filter((item) => item.type === "document")
        .toArray();

      const canvasItemIds = linkedCanvasItems.map((item) => item.id);

      await db.notes
        .where("documentId")
        .equals(documentId)
        .delete();

      await db.highlights
        .where("documentId")
        .equals(documentId)
        .delete();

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

      await db.documents.delete(documentId);
    }
  );
}
