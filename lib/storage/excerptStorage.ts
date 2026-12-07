import { db, type Excerpt } from "@/lib/db";

export async function createExcerpt(
  excerpt: Omit<Excerpt, "id" | "createdAt">
): Promise<string> {
  const id = crypto.randomUUID();

  await db.excerpts.add({
    ...excerpt,
    id,
    createdAt: new Date().toISOString(),
  });

  return id;
}

export async function getExcerptsByDocument(
  documentId: string
): Promise<Excerpt[]> {
  return db.excerpts
    .where("documentId")
    .equals(documentId)
    .sortBy("createdAt");
}

export async function getExcerptsByWorkspace(
  workspaceId: string
): Promise<Excerpt[]> {
  return db.excerpts
    .where("workspaceId")
    .equals(workspaceId)
    .sortBy("createdAt");
}

export async function deleteExcerpt(
  excerptId: string
): Promise<void> {
  await db.excerpts.delete(excerptId);
}

export async function updateExcerpt(
  excerptId: string,
  selectedText: string
): Promise<void> {
  await db.excerpts.update(excerptId, {
    selectedText,
  });
}