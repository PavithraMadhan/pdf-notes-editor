import { db, type Highlight, type HighlightRect } from "@/lib/db";
import { generateId } from "@/lib/utils/idUtils";

export const HIGHLIGHT_COLORS = [
  "#FDE68A",
  "#A7F3D0",
  "#BFDBFE",
  "#FBCFE8",
  "#DDD6FE",
] as const;

export async function createHighlight(
  workspaceId: string,
  documentId: string,
  pageNumber: number,
  selectedText: string,
  color: string = HIGHLIGHT_COLORS[0],
  note: string = "",
  position?: HighlightRect[]
): Promise<Highlight> {
  const trimmedText = selectedText.trim();

  if (!trimmedText) {
    throw new Error("Highlighted text cannot be empty.");
  }

  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    throw new Error("Invalid PDF page number.");
  }

  if (!(HIGHLIGHT_COLORS as readonly string[]).includes(color)) {
    throw new Error("Invalid highlight colour.");
  }

  const workspace = await db.workspaces.get(workspaceId);

  if (!workspace) {
    throw new Error("Workspace not found.");
  }

  const document = await db.documents.get(documentId);

  if (!document || document.workspaceId !== workspaceId) {
    throw new Error("Document not found in this workspace.");
  }

  if (document.pageCount !== null && pageNumber > document.pageCount) {
    throw new Error("Page number exceeds the document's page count.");
  }

  const highlight: Highlight = {
    id: generateId(),
    workspaceId,
    documentId,
    pageNumber,
    selectedText: trimmedText,
    note: note.trim(),
    color,
    ...(position?.length ? { position } : {}),
    createdAt: new Date().toISOString(),
  };

  await db.highlights.add(highlight);

  return highlight;
}

export async function getHighlightsByDocument(
  documentId: string
): Promise<Highlight[]> {
  return db.highlights
    .where("documentId")
    .equals(documentId)
    .sortBy("pageNumber");
}

export async function getHighlightsByWorkspace(
  workspaceId: string
): Promise<Highlight[]> {
  return db.highlights
    .where("workspaceId")
    .equals(workspaceId)
    .toArray();
}

export async function getHighlightsByPage(
  documentId: string,
  pageNumber: number
): Promise<Highlight[]> {
  return db.highlights
    .where("[documentId+pageNumber]")
    .equals([documentId, pageNumber])
    .toArray();
}

export async function getHighlightById(
  highlightId: string
): Promise<Highlight | undefined> {
  return db.highlights.get(highlightId);
}

export async function updateHighlight(
  highlightId: string,
  updates: Partial<Pick<Highlight, "selectedText" | "note" | "color">>
): Promise<void> {
  const highlight = await db.highlights.get(highlightId);

  if (!highlight) {
    throw new Error("Highlight not found.");
  }

  if (
    updates.color !== undefined &&
    !(HIGHLIGHT_COLORS as readonly string[]).includes(updates.color)
  ) {
    throw new Error("Invalid highlight colour.");
  }

  if (
    updates.selectedText !== undefined &&
    !updates.selectedText.trim()
  ) {
    throw new Error("Highlighted text cannot be empty.");
  }

  await db.highlights.update(highlightId, {
    ...(updates.selectedText !== undefined
      ? { selectedText: updates.selectedText.trim() }
      : {}),
    ...(updates.note !== undefined ? { note: updates.note.trim() } : {}),
    ...(updates.color !== undefined ? { color: updates.color } : {}),
  });
}

export async function deleteHighlight(
  highlightId: string
): Promise<void> {
  const highlight = await db.highlights.get(highlightId);

  if (!highlight) {
    throw new Error("Highlight not found.");
  }

  await db.highlights.delete(highlightId);
}

