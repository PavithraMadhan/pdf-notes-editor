
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  IconButton,
  Menu,
  MenuItem,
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
  onDelete: (workspaceId: string) => void;
}

export default function WorkspaceCard({
  workspace,
  onDelete,
}: WorkspaceCardProps) {
  const [menuAnchor, setMenuAnchor] =
    useState<HTMLElement | null>(null);

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>
  ) => {
    event.stopPropagation();
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleDelete = () => {
    handleMenuClose();
    onDelete(workspace.id);
  };

  return (
    <Card
      sx={{
        height: "100%",
        position: "relative",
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
        component={Link}
        href={`/workspaces/${workspace.id}`}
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

      <IconButton
        aria-label="Workspace options"
        onClick={handleMenuOpen}
        size="small"
        sx={{
          position: "absolute",
          top: "1rem",
          right: "0.75rem",
          zIndex: 2,
          color: "text.secondary",
          bgcolor: "background.paper",
          "&:hover": {
            bgcolor: "action.hover",
          },
        }}
      >
        <MoreHorizIcon />
      </IconButton>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem
          onClick={handleDelete}
          sx={{
            color: "error.main",
            fontSize: "0.875rem",
          }}
        >
          Delete workspace
        </MenuItem>
      </Menu>
    </Card>
  );
}
