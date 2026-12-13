import { homedir } from "node:os";
import { join } from "node:path";

export type Kind = "data" | "state" | "cache" | "config";

const XDG: Record<Kind, [variable: string, fallback: string[]]> = {
  data: ["XDG_DATA_HOME", [".local", "share"]],
  state: ["XDG_STATE_HOME", [".local", "state"]],
  cache: ["XDG_CACHE_HOME", [".cache"]],
  config: ["XDG_CONFIG_HOME", [".config"]],
};

/** A set XDG variable wins on every system; unset, macOS keeps its own folders. */
export function dir(kind: Kind): string {
  const [variable, fallback] = XDG[kind];
  const set = process.env[variable];
  if (set) return join(set, "rising");
  const home = homedir();
  if (process.platform === "darwin") {
    if (kind === "cache") return join(home, "Library", "Caches", "rising");
    return join(home, "Library", "Application Support", "rising", kind);
  }
  return join(home, ...fallback, "rising");
}
