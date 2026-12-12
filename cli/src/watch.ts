// `rising watch`: check an exercise again each time its directory changes, until it passes.
// It polls, since file events miss what a git command does inside .git on some systems.

import { lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { check, type Place } from "./exercise";
import { say } from "./messages";

const POLL_MS = 500;

function walk(at: string, lines: string[]): void {
  let entries: string[];
  try {
    entries = readdirSync(at);
  } catch {
    return;
  }
  for (const name of entries) {
    const path = join(at, name);
    try {
      const stat = lstatSync(path);
      if (stat.isDirectory()) walk(path, lines);
      else lines.push(`${path} ${stat.mtimeMs} ${stat.size}`);
    } catch {
      // Deleted between the listing and the stat.
    }
  }
}

/** One line per file under `folder`: its path, modification time and size. */
function snapshot(folder: string): string {
  const lines: string[] = [];
  walk(folder, lines);
  return lines.toSorted().join("\n");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function watch(place: Place): Promise<number> {
  for (;;) {
    if ((await check(place)) === 0) return 0;
    console.log(say(place.course.lang, "watching", { name: place.name }));
    // Taken after the check, so what the check itself writes does not count.
    const before = snapshot(place.target);
    while (snapshot(place.target) === before) await sleep(POLL_MS);
  }
}
