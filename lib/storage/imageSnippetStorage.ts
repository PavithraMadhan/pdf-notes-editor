
import { db } from "@/lib/db";
import type { ImageSnippet } from "@/lib/db";

export async function createImageSnippet(
  workspaceId: string,
  documentId: string,
  documentName: string,
  pageNumber: number,
  image: Blob
): Promise<string> {
  const snippet: ImageSnippet = {
    id: crypto.randomUUID(),
    workspaceId,
    documentId,
    documentName,
    pageNumber,
    image,
    createdAt: new Date().toISOString(),
  };

  await db.imageSnippets.add(snippet);

  return snippet.id;
}

export async function getImageSnippetsByWorkspace(
  workspaceId: string
): Promise<ImageSnippet[]> {
  return db.imageSnippets
    .where("workspaceId")
    .equals(workspaceId)
    .reverse()
    .sortBy("createdAt");
}

export async function getImageSnippetsByDocument(
  documentId: string
): Promise<ImageSnippet[]> {
  return db.imageSnippets
    .where("documentId")
    .equals(documentId)
    .reverse()
    .sortBy("createdAt");
}

export async function getImageSnippetById(
  id: string
): Promise<ImageSnippet | undefined> {
  return db.imageSnippets.get(id);
}

export async function deleteImageSnippet(
  id: string
): Promise<void> {
  await db.imageSnippets.delete(id);
}
