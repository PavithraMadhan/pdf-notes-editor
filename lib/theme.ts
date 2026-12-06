import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#303B49",
    },
    background: {
      default: "#F7F8FA",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#202832",
      secondary: "#737D89",
    },
    divider: "#E8EBEF",
  },
  typography: {
    fontFamily: 'Inter, "Segoe UI", sans-serif',
    h4: {
      fontSize: "1.65rem",
      fontWeight: 650,
      letterSpacing: "-0.04em",
    },
    h6: {
      fontSize: "1rem",
      fontWeight: 600,
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: "none",
          border: "1px solid #E8EBEF",
        },
      },
    },
  },
});

export default theme;