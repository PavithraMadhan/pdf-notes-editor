import WorkspacePage from "@/components/workspace/WorkspacesPage";

interface WorkspaceRouteProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

export default async function WorkspaceRoute({
  params,
}: WorkspaceRouteProps) {
  const { workspaceId } = await params;

  return <WorkspacePage workspaceId={workspaceId} />;
}
