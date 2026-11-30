import { useContext } from "react";
import ThemeContext from "./theme-context";

export function useTheme() {
  const themeContext = useContext(ThemeContext);
  if (!themeContext) {
    throw new Error("useTheme must be used inside ThemeProvider.");
  }
  return themeContext;
}
https://github.com/vishalchang246/gym_frontEnd.git
