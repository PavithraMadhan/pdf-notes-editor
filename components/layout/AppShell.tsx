
import { Suspense } from "react";
import { Box } from "@mui/material";

import Sidebar from "./SideBar";

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100dvh",
        width: "100%",
        overflowX: "hidden",
      }}
    >
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
