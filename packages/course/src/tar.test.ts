import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pack, unpack } from "./tar";

const encoder = new TextEncoder();
const into = mkdtempSync(join(tmpdir(), "tar-"));
afterEach(() => rmSync(into, { recursive: true, force: true }));

test("unpack gives back the files pack was given", () => {
  const deep = `${"unit/".repeat(30)}exercise/readme.md`;
  const files = [
    { path: "course.toml", body: encoder.encode('title = "T"\n') },
    { path: "exercises/a/setup.sh", body: encoder.encode("#!/bin/sh\n") },
    { path: deep, body: new Uint8Array(1000).fill(65) },
  ];
  unpack(pack(files), into);
  for (const file of files) {
    expect(readFileSync(join(into, file.path))).toEqual(Buffer.from(file.body));
  }
  expect(statSync(join(into, "exercises/a/setup.sh")).mode & 0o111).not.toBe(0);
  expect(statSync(join(into, "course.toml")).mode & 0o111).toBe(0);
});

test("pack gives the same bytes for the same files", () => {
  const files = [{ path: "a", body: encoder.encode("x") }];
  expect(pack(files)).toEqual(pack(files));
});

test("unpack refuses a path that leaves the folder", () => {
  const archive = pack([{ path: "../escape", body: encoder.encode("x") }]);
  expect(() => unpack(archive, into)).toThrow("unsafe path");
});
