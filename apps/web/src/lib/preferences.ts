const THEME = "rising-theme";
const GUIDE = "rising-guide-hidden";

export const GUIDE_ID = "get-started";

type Theme = "light" | "dark";

/**
 * Runs in <head> before the body paints, so a stored choice never flashes the other state. A
 * link to the guide shows it even after the learner hid it.
 */
export const PREFERENCES_SCRIPT = `try{var s=localStorage,t=s.getItem("${THEME}"),d=document.documentElement;if(t==="light"||t==="dark")d.dataset.theme=t;if(s.getItem("${GUIDE}")&&location.hash!=="#${GUIDE_ID}")d.dataset.guide="hidden"}catch(e){}`;

export function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Private mode may refuse storage; the choice then lasts for this page. */
export function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

/** Stored JSON another version of the site may have written, or a hand edit broke. */
export function readJson(key: string): unknown {
  const text = read(key);
  if (text === null) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export function toggleTheme(): void {
  const stored = read(THEME);
  const now: Theme =
    stored === "light" || stored === "dark"
      ? stored
      : matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  const next: Theme = now === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  write(THEME, next);
}

export function hideGuide(): void {
  document.documentElement.dataset.guide = "hidden";
  write(GUIDE, "1");
}
