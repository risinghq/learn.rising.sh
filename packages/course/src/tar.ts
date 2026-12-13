// A course archive is a gzipped ustar of regular files only: no links, owners or times.
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";

export type File = { path: string; body: Uint8Array };

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function mode(path: string): number {
  return path.endsWith(".sh") ? 0o755 : 0o644;
}

function write(block: Uint8Array, at: number, length: number, text: string) {
  const bytes = encoder.encode(text);
  if (bytes.length > length) throw new Error(`tar field too long: ${text}`);
  block.set(bytes, at);
}

function read(block: Uint8Array, at: number, length: number): string {
  const text = decoder.decode(block.subarray(at, at + length));
  const end = text.indexOf("\0");
  return end === -1 ? text : text.slice(0, end);
}

function toOctal(value: number, length: number): string {
  return value.toString(8).padStart(length - 1, "0");
}

function fromOctal(block: Uint8Array, at: number, length: number): number {
  return parseInt(read(block, at, length).trim() || "0", 8);
}

/** A ustar path: a name of up to 100 bytes, with the rest of the path in the 155-byte prefix. */
function split(path: string): [string, string] {
  if (encoder.encode(path).length <= 100) return ["", path];
  for (
    let cut = path.indexOf("/");
    cut !== -1;
    cut = path.indexOf("/", cut + 1)
  ) {
    const [prefix, name] = [path.slice(0, cut), path.slice(cut + 1)];
    if (
      encoder.encode(prefix).length <= 155 &&
      encoder.encode(name).length <= 100
    )
      return [prefix, name];
  }
  throw new Error(`path too long for a tar header: ${path}`);
}

function header(file: File): Uint8Array {
  const block = new Uint8Array(512);
  const [prefix, name] = split(file.path);
  write(block, 0, 100, name);
  write(block, 100, 8, toOctal(mode(file.path), 8));
  write(block, 108, 8, toOctal(0, 8));
  write(block, 116, 8, toOctal(0, 8));
  write(block, 124, 12, toOctal(file.body.length, 12));
  write(block, 136, 12, toOctal(0, 12));
  write(block, 148, 8, "        ");
  write(block, 156, 1, "0");
  write(block, 257, 6, "ustar\0");
  write(block, 263, 2, "00");
  write(block, 345, 155, prefix);
  const sum = block.reduce((total, byte) => total + byte, 0);
  write(block, 148, 8, `${toOctal(sum, 7)}\0 `);
  return block;
}

/** The same files give the same bytes, so an unchanged course keeps its cache entries. */
export function pack(files: File[]): Uint8Array {
  const parts: Uint8Array[] = [];
  for (const file of files) {
    parts.push(
      header(file),
      file.body,
      new Uint8Array((512 - (file.body.length % 512)) % 512),
    );
  }
  parts.push(new Uint8Array(1024));
  return gzipSync(Buffer.concat(parts), { level: 9 });
}

export function* entries(
  archive: Uint8Array,
): Generator<File & { mode: number }> {
  const tar = gunzipSync(archive);
  let at = 0;
  while (at + 512 <= tar.length && tar[at] !== 0) {
    const block = tar.subarray(at, at + 512);
    const prefix = read(block, 345, 155);
    const name = read(block, 0, 100);
    const size = fromOctal(block, 124, 12);
    const type = read(block, 156, 1);
    const body = tar.subarray(at + 512, at + 512 + size);
    at += 512 + Math.ceil(size / 512) * 512;
    if (type !== "0" && type !== "") continue;
    const path = prefix ? `${prefix}/${name}` : name;
    yield { path, body, mode: fromOctal(block, 100, 8) };
  }
}

export function unpack(archive: Uint8Array, into: string): void {
  for (const file of entries(archive)) {
    if (file.path.startsWith("/") || file.path.split("/").includes("..")) {
      throw new Error(`unsafe path in course archive: ${file.path}`);
    }
    const path = join(into, file.path);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, file.body);
    if (file.mode & 0o111) chmodSync(path, 0o755);
  }
}
