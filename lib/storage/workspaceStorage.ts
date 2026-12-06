
import { db, type Workspace } from "@/lib/db";
import { generateId } from "@/lib/utils/idUtils";

export async function createWorkspace(
  name: string,
  description: string = ""
): Promise<Workspace> {
  const now = new Date().toISOString();

  const workspace: Workspace = {
    id: generateId(),
    name: name.trim(),
    description: description.trim(),
    createdAt: now,
    updatedAt: now,
  };

  await db.workspaces.add(workspace);

  return workspace;
}

export async function getAllWorkspaces(): Promise<Workspace[]> {
  return db.workspaces.orderBy("createdAt").reverse().toArray();
}

export async function getWorkspaceById(
  id: string
): Promise<Workspace | undefined> {
  return db.workspaces.get(id);
}

export async function updateWorkspace(
  id: string,
  updates: Partial<Pick<Workspace, "name" | "description">>
): Promise<void> {
  const existingWorkspace = await db.workspaces.get(id);

  if (!existingWorkspace) {
    throw new Error("Workspace not found.");
  }

  await db.workspaces.update(id, {
    ...updates,
    name: updates.name?.trim() ?? existingWorkspace.name,
    description:
      updates.description?.trim() ?? existingWorkspace.description,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteWorkspace(id: string): Promise<void> {
  await db.transaction(
    "rw",
    [
      db.workspaces,
      db.folders,
      db.documents,
      db.notes,
      db.highlights,
      db.canvasItems,
      db.canvasConnections,
    ],
    async () => {
      const workspace = await db.workspaces.get(id);

      if (!workspace) {
        throw new Error("Workspace not found.");
      }

      await db.folders.where("workspaceId").equals(id).delete();
      await db.documents.where("workspaceId").equals(id).delete();
      await db.notes.where("workspaceId").equals(id).delete();
      await db.highlights.where("workspaceId").equals(id).delete();
      await db.canvasItems.where("workspaceId").equals(id).delete();
      await db.canvasConnections.where("workspaceId").equals(id).delete();

      await db.workspaces.delete(id);
    }
  );
}
