import { createContext, useContext, useState } from "react";

export function ThemeProvider({ children, initial = "light" }) {
  return children;
}

export function useTheme() {
  return { theme: "light", toggle() {} };
}

export function ThemeButton() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>Theme: {theme}</button>;
}
