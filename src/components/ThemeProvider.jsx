import { useEffect, useState } from "react";
import ThemeContext from "./theme-context";

const THEME_STORAGE_KEY = "admin-dashboard-theme";

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => (
    localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark"
  ));

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <div className={`app-theme app-theme-${theme}`}>{children}</div>
    </ThemeContext.Provider>
  );
}
