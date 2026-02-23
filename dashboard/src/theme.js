import { createTheme } from "@mui/material/styles";

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#38bdf8" },
    background: {
      default: "#0b1220",
      paper: "#020617",
    },
  },
});
