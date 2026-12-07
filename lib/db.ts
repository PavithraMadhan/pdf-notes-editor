
import Dexie, { type EntityTable } from "dexie";

export interface Workspace {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  workspaceId: string;
  name: string;
  parentFolderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  workspaceId: string;
  folderId: string | null;
  name: string;
  file: Blob;
  fileSize: number;
  pageCount: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  workspaceId: string;
  documentId: string | null;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface HighlightRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Highlight {
  id: string;
  workspaceId: string;
  documentId: string;
  pageNumber: number;
  selectedText: string;
  note: string;
  color: string;
  position?: HighlightRect[];
  createdAt: string;
}

export interface Excerpt {
  id: string;
  workspaceId: string;
  documentId: string;
  pageNumber: number;
  selectedText: string;
  createdAt: string;
}

export interface CanvasItem {
  id: string;
  workspaceId: string;
  type: "note" | "document" | "highlight" | "excerpt" | "imageSnippet";
  referenceId: string;
  positionX: number;
  positionY: number;
  createdAt: string;
  updatedAt: string;
}

export interface CanvasText {
  id: string;
  workspaceId: string;
  content: string;
  positionX: number;
  positionY: number;
  createdAt: string;
  updatedAt: string;
}

export interface CanvasConnection {
  id: string;
  workspaceId: string;
  sourceId: string;
  targetId: string;
  createdAt: string;
}

export interface ImageSnippet {
  id: string;
  workspaceId: string;
  documentId: string;
  documentName: string;
  pageNumber: number;
  image: Blob;
  createdAt: string;
}

class ResearchDatabase extends Dexie {
  workspaces!: EntityTable<Workspace, "id">;
  folders!: EntityTable<Folder, "id">;
  documents!: EntityTable<Document, "id">;
  notes!: EntityTable<Note, "id">;
  highlights!: EntityTable<Highlight, "id">;
  excerpts!: EntityTable<Excerpt, "id">;
  canvasItems!: EntityTable<CanvasItem, "id">;
  canvasTexts!: EntityTable<CanvasText, "id">;
  canvasConnections!: EntityTable<CanvasConnection, "id">;
  imageSnippets!: EntityTable<ImageSnippet, "id">;

  constructor() {
    super("ResearchSpaceDB");

    this.version(1).stores({
      workspaces: "id, name, createdAt",
      folders: "id, workspaceId, parentFolderId, name",
      documents: "id, workspaceId, folderId, name, createdAt",
      notes: "id, workspaceId, documentId, updatedAt",
      highlights:
        "id, workspaceId, documentId, pageNumber, [documentId+pageNumber]",
      canvasItems:
        "id, workspaceId, type, referenceId, [workspaceId+type+referenceId]",
      canvasConnections:
        "id, workspaceId, sourceId, targetId, [sourceId+targetId]",
    });

    this.version(2).stores({
      excerpts:
        "id, workspaceId, documentId, pageNumber, [documentId+pageNumber]",
    });

    this.version(3).stores({
      imageSnippets:
        "id, workspaceId, documentId, pageNumber, [documentId+pageNumber]",
    });

    this.version(4).stores({
      canvasTexts: "id, workspaceId, createdAt, updatedAt",
    });
  }
}

export const db = new ResearchDatabase();
