import type { Workspace, RecentDocument } from "@/types";

export const workspaces: Workspace[] = [
  {
    id: "1",
    name: "Design Research",
    description: "Research on design principles and user experience.",
    documentCount: 8,
    updatedAt: "Updated today",
    color: "#DCE8F5",
  },
  {
    id: "2",
    name: "Psychology",
    description: "Behaviour, cognition and human psychology.",
    documentCount: 5,
    updatedAt: "Updated yesterday",
    color: "#E9E3F5",
  },
  {
    id: "3",
    name: "Personal Reading",
    description: "Books, articles and interesting references.",
    documentCount: 12,
    updatedAt: "Updated 3 days ago",
    color: "#E3EDE5",
  },
];

export const recentDocuments: RecentDocument[] = [
  {
    id: "1",
    name: "Principles of User Experience Design.pdf",
    workspace: "Design Research",
    updatedAt: "Today",
    pageCount: 42,
  },
  {
    id: "2",
    name: "Cognitive Psychology - An Introduction.pdf",
    workspace: "Psychology",
    updatedAt: "Yesterday",
    pageCount: 86,
  },
  {
    id: "3",
    name: "The Design of Everyday Things.pdf",
    workspace: "Personal Reading",
    updatedAt: "Nov 30",
    pageCount: 240,
  },
];