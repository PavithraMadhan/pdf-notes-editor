
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
} from "@mui/material";

import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";

const navigation = [
  {
    label: "Overview",
    icon: <DashboardOutlinedIcon />,
    href: "/",
  },
  {
    label: "Workspaces",
    icon: <FolderOutlinedIcon />,
    href: "/workspaces",
  },
  {
    label: "Documents",
    icon: <DescriptionOutlinedIcon />,
    href: "/documents",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <Box
      component="aside"
      sx={{
        width: "15rem",
        minWidth: "15rem",
        height: "100dvh",
        position: "sticky",
        top: "0",
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        bgcolor: "background.paper",
        borderRight: "0.0625rem solid",
        borderColor: "divider",
        p: "1rem",
      }}
    >
      <Box sx={{ px: "0.5rem", py: "0.75rem", mb: "1.5rem" }}>
        <Typography sx={{ fontWeight: 700, fontSize: "1.1rem" }}>
          Research Space
        </Typography>

        <Typography variant="caption" color="text.secondary">
          Your personal knowledge workspace
        </Typography>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ px: "0.5rem", mb: "0.5rem", fontWeight: 600 }}
      >
        WORKSPACE
      </Typography>

      <List disablePadding>
        {navigation.map((item) => {
          const selected =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              selected={selected}
              sx={{
                borderRadius: "0.5rem",
                mb: "0.25rem",
                minHeight: "2.625rem",
                "&.Mui-selected": {
                  bgcolor: "#EEF1F5",
                  color: "#303B49",
                },
                "&.Mui-selected:hover": {
                  bgcolor: "#E8ECF1",
                },
              }}
            >
              <ListItemIcon
                sx={{ minWidth: "2.25rem", color: "inherit" }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText
                disableTypography
                primary={
                  <Typography
                    component="span"
                    sx={{
                      fontSize: "0.875rem",
                      fontWeight: 550,
                    }}
                  >
                    {item.label}
                  </Typography>
                }
              />
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ my: "1rem" }} />

      <List disablePadding>
        <ListItemButton
          sx={{
            borderRadius: "0.5rem",
            minHeight: "2.625rem",
          }}
        >
          <ListItemIcon sx={{ minWidth: "2.25rem" }}>
            <SearchOutlinedIcon />
          </ListItemIcon>

          <ListItemText
            disableTypography
            primary={
              <Typography
                component="span"
                sx={{ fontSize: "0.875rem" }}
              >
                Search
              </Typography>
            }
          />
        </ListItemButton>

        <ListItemButton
          sx={{
            borderRadius: "0.5rem",
            minHeight: "2.625rem",
          }}
        >
          <ListItemIcon sx={{ minWidth: "2.25rem" }}>
            <SettingsOutlinedIcon />
          </ListItemIcon>

          <ListItemText
            disableTypography
            primary={
              <Typography
                component="span"
                sx={{ fontSize: "0.875rem" }}
              >
                Settings
              </Typography>
            }
          />
        </ListItemButton>
      </List>

      <Box sx={{ flex: 1 }} />

      <Box
        sx={{
          p: "0.75rem",
          bgcolor: "#F7F8FA",
          borderRadius: "0.5rem",
        }}
      >
        <Typography variant="caption" color="text.secondary">
          LOCAL WORKSPACE
        </Typography>

        <Typography
          sx={{
            fontSize: "0.8rem",
            fontWeight: 550,
            mt: "0.25rem",
          }}
        >
          Your data is stored on this device.
        </Typography>
      </Box>
    </Box>
  );
}
