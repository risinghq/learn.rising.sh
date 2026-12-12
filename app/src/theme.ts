// The light or dark choice. With nothing stored the page follows the system through
// `color-scheme: light dark`; a stored choice sets `data-theme` on <html>, which the tokens read.

const KEY = "rising-theme";

type Theme = "light" | "dark";

/**
 * Runs in <head> before the body paints, so a stored choice never flashes the other theme.
 * Document.tsx inlines it into every page the server renders.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function stored(): Theme | undefined {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : undefined;
  } catch {
    return undefined;
  }
}

export function applyTheme(): void {
  const theme = stored();
  if (theme) document.documentElement.dataset.theme = theme;
}

/** Flips the theme the learner sees now and remembers it. */
export function toggleTheme(): void {
  const now =
    stored() ??
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next: Theme = now === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Private mode may refuse storage; the choice then lasts for this page.
  }
}
