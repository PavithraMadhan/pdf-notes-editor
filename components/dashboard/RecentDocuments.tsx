import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import type { RecentDocument } from "@/types";

interface RecentDocumentsProps {
  documents: RecentDocument[];
}

export default function RecentDocuments({
  documents,
}: RecentDocumentsProps) {
  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Typography variant="h6">Recently opened</Typography>
        <Typography variant="caption" color="text.secondary">
          {documents.length} documents
        </Typography>
      </Box>

      <List disablePadding>
        {documents.map((document) => (
          <ListItem
            key={document.id}
            disableGutters
            sx={{
              py: 1.5,
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <ListItemIcon sx={{ minWidth: 42 }}>
              <Box
                sx={{
                  width: 34,
                  height: 38,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 1,
                  bgcolor: "#FCEFED",
                  color: "#C45B51",
                }}
              >
                <PictureAsPdfOutlinedIcon fontSize="small" />
              </Box>
            </ListItemIcon>

            <ListItemText
              primary={document.name}
              secondary={document.workspace}
              slotProps={{
                primary: {
                  noWrap: true,
                  sx: {
                    fontSize: "0.875rem",
                    fontWeight: 550,
                  },
                },
                secondary: {
                  sx: {
                    fontSize: "0.75rem",
                  },
                },
              }}
            />

            <Box sx={{ textAlign: "right", ml: 2, flexShrink: 0 }}>
              <Typography variant="caption" color="text.secondary">
                {document.updatedAt}
              </Typography>
              <Typography
                sx= {{display:"block",
                variant: "caption",
                color:"text.secondary"}}
              >
                {document.pageCount} pages
              </Typography>
            </Box>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}