
"use client";

import { useRouter } from "next/navigation";

import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Typography,
} from "@mui/material";

import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";

import type { Workspace as DbWorkspace } from "@/lib/db";

type WorkspaceCardData = Pick<
  DbWorkspace,
  "id" | "name" | "description" | "updatedAt"
> & {
  documentCount?: number;
  color?: string;
};

interface WorkspaceCardProps {
  workspace: WorkspaceCardData;
}

export default function WorkspaceCard({
  workspace,
}: WorkspaceCardProps) {
  const router = useRouter();

  const handleOpenWorkspace = () => {
    router.push(`/workspaces/${workspace.id}`);
  };

  return (
    <Card
      sx={{
        height: "100%",
        border: "1px solid",
        borderColor: "divider",
        transition: "border-color 150ms ease, transform 150ms ease",
        "&:hover": {
          borderColor: "#B9C2CD",
          transform: "translateY(-2px)",
        },
      }}
    >
      <CardActionArea
        onClick={handleOpenWorkspace}
        sx={{
          height: "100%",
          alignItems: "stretch",
        }}
      >
        <CardContent
          sx={{
            p: "1rem",
            "&:last-child": {
              pb: "1rem",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box
              sx={{
                width: "2.5rem",
                height: "2.5rem",
                borderRadius: "0.5rem",
                bgcolor: workspace.color ?? "#E8EEF5",
                display: "grid",
                placeItems: "center",
                color: "#303B49",
              }}
            >
              <FolderOutlinedIcon />
            </Box>

            <MoreHorizIcon
              sx={{
                color: "text.secondary",
              }}
            />
          </Box>

          <Typography
            sx={{
              fontWeight: 600,
              mt: "1rem",
              mb: "0.375rem",
            }}
          >
            {workspace.name}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              minHeight: "2.5rem",
              lineHeight: 1.5,
            }}
          >
            {workspace.description || "No description added."}
          </Typography>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mt: "1.5rem",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: {
                  xs: "0.75rem",
                  sm: "1rem",
                },
              }}
            >
              <DescriptionOutlinedIcon
                sx={{
                  fontSize: "1rem",
                  color: "text.secondary",
                }}
              />

              <Typography
                variant="caption"
                sx={{ color: "text.secondary" }}
              >
                {workspace.documentCount ?? 0} documents
              </Typography>
            </Box>

            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              {workspace.updatedAt}
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
