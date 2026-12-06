export interface Workspace {
  id: string;
  name: string;
  description: string;
  documentCount: number;
  updatedAt: string;
  color: string;
}

export interface RecentDocument {
  id: string;
  name: string;
  workspace: string;
  updatedAt: string;
  pageCount: number;
}