// Unpack the plain ustar archive that packages/course/src/bundle.ts writes: regular files only,
// each a 512-byte header and its data padded to 512 bytes.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const decoder = new TextDecoder();

function field(block: Uint8Array, at: number, length: number): string {
  const text = decoder.decode(block.subarray(at, at + length));
  const end = text.indexOf("\0");
  return end === -1 ? text : text.slice(0, end);
}

function octal(block: Uint8Array, at: number, length: number): number {
  return parseInt(field(block, at, length).trim() || "0", 8);
}

/** Write every file in `tar` under `into`, keeping the executable bit. */
export function unpack(tar: Uint8Array, into: string): void {
  let at = 0;
  while (at + 512 <= tar.length && tar[at] !== 0) {
    const header = tar.subarray(at, at + 512);
    const prefix = field(header, 345, 155);
    const name = prefix
      ? `${prefix}/${field(header, 0, 100)}`
      : field(header, 0, 100);
    const size = octal(header, 124, 12);
    const type = field(header, 156, 1);
    const body = tar.subarray(at + 512, at + 512 + size);
    at += 512 + Math.ceil(size / 512) * 512;
    if (type !== "0" && type !== "") continue;
    if (name.startsWith("/") || name.split("/").includes("..")) {
      throw new Error(`unsafe path in course archive: ${name}`);
    }
    const path = join(into, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, body);
    if (octal(header, 100, 8) & 0o111) chmodSync(path, 0o755);
  }
}
