import { lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const POLL_MS = 500;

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

export function snapshot(folder: string): string {
  const lines: string[] = [];
  walk(folder, lines);
  return lines.toSorted().join("\n");
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
