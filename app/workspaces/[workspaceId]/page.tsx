import { Suspense } from "react";
import { Box, CircularProgress } from "@mui/material";
import WorkspacesPage from "@/components/workspace/WorkspacesPage";

interface WorkspaceRouteProps {
  params: Promise<{ workspaceId: string }>;
}

export default function WorkspaceRoute({ params }: WorkspaceRouteProps) {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "50vh",
          }}
        >
          <CircularProgress />
        </Box>
      }
    >
      <WorkspaceContent params={params} />
    </Suspense>
  );
}

async function WorkspaceContent({ params }: WorkspaceRouteProps) {
  const { workspaceId } = await params;

  return <WorkspacesPage workspaceId={workspaceId} />;
}