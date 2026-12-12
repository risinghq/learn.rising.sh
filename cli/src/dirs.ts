// Where `rising` keeps its files on each OS.
//
//   data    downloaded course revisions
//   state   local progress
//   cache   course environments, rebuilt at will
//   config  the account token

import { homedir } from "node:os";
import { join } from "node:path";

export type Kind = "data" | "state" | "cache" | "config";

function xdg(kind: Kind): string {
  const home = homedir();
  switch (kind) {
    case "data":
      return process.env.XDG_DATA_HOME || join(home, ".local", "share");
    case "state":
      return process.env.XDG_STATE_HOME || join(home, ".local", "state");
    case "cache":
      return process.env.XDG_CACHE_HOME || join(home, ".cache");
    case "config":
      return process.env.XDG_CONFIG_HOME || join(home, ".config");
  }
}

export function dir(kind: Kind): string {
  const home = homedir();
  if (process.platform === "darwin") {
    if (kind === "cache") return join(home, "Library", "Caches", "rising");
    return join(home, "Library", "Application Support", "rising", kind);
  }
  return join(xdg(kind), "rising");
}
