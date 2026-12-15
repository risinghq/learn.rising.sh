import { createContext, useContext, useState } from "react";

const ThemeContext = createContext({ theme: "light", toggle() {} });

export function ThemeProvider({ children, initial = "light" }) {
  const [theme, setTheme] = useState(initial);
  const toggle = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeButton() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>Theme: {theme}</button>;
}
