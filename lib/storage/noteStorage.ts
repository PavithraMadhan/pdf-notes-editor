
import { db, type Note } from "@/lib/db";
import { generateId } from "@/lib/utils/idUtils";

export async function createNote(
  workspaceId: string,
  title: string,
  content: string = "",
  documentId: string | null = null
): Promise<Note> {
  const trimmedTitle = title.trim();

  if (!trimmedTitle) {
    throw new Error("Note title cannot be empty.");
  }

  const workspace = await db.workspaces.get(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found.");
  }

  if (documentId) {
    const document = await db.documents.get(documentId);

    if (!document || document.workspaceId !== workspaceId) {
      throw new Error("Document not found in this workspace.");
    }
  }

  const now = new Date().toISOString();

  const note: Note = {
    id: generateId(),
    workspaceId,
    documentId,
    title: trimmedTitle,
    content,
    createdAt: now,
    updatedAt: now,
  };

  await db.notes.add(note);

  return note;
}

export async function getNotesByWorkspace(
  workspaceId: string
): Promise<Note[]> {
  return db.notes
    .where("workspaceId")
    .equals(workspaceId)
    .reverse()
    .sortBy("updatedAt");
}

export async function getNotesByDocument(
  documentId: string
): Promise<Note[]> {
  return db.notes
    .where("documentId")
    .equals(documentId)
    .reverse()
    .sortBy("updatedAt");
}

export async function getStandaloneNotes(
  workspaceId: string
): Promise<Note[]> {
  return db.notes
    .where("workspaceId")
    .equals(workspaceId)
    .filter((note) => note.documentId === null)
    .toArray();
}

export async function getNoteById(
  noteId: string
): Promise<Note | undefined> {
  return db.notes.get(noteId);
}

export async function updateNote(
  noteId: string,
  updates: Partial<Pick<Note, "title" | "content">>
): Promise<void> {
  const note = await db.notes.get(noteId);

  if (!note) {
    throw new Error("Note not found.");
  }

  const updatedTitle = updates.title?.trim();

  if (updates.title !== undefined && !updatedTitle) {
    throw new Error("Note title cannot be empty.");
  }

  await db.notes.update(noteId, {
    ...(updatedTitle !== undefined ? { title: updatedTitle } : {}),
    ...(updates.content !== undefined ? { content: updates.content } : {}),
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteNote(noteId: string): Promise<void> {
  const note = await db.notes.get(noteId);

  if (!note) {
    throw new Error("Note not found.");
  }

  await db.notes.delete(noteId);
}
