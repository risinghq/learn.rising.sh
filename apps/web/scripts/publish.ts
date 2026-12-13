// Publish the repository's courses to the course bucket through the cf CLI.
//
//   bun scripts/publish.ts --local   into the bucket `vite dev` reads (.cloudflare/state)
//   bun scripts/publish.ts           into the real bucket; cf reads CLOUDFLARE_API_TOKEN and
//                                    CLOUDFLARE_ACCOUNT_ID
//
// A revision folder never changes, so only folders the live index does not name are uploaded.
// The index goes last: until it is written, readers see the previous revisions whole.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  INDEX_KEY,
  index,
  revisions,
  type BucketObject,
} from "@learn/course/build";
import type { Card } from "@learn/course/types";
import config from "../cloudflare.config";

const APP = fileURLToPath(new URL("..", import.meta.url));
const COURSES = fileURLToPath(new URL("../../../courses", import.meta.url));
const BUCKET: string = bucketName(config.worker.env.COURSES.name);

function bucketName(name: string | undefined): string {
  if (!name) throw new Error("cloudflare.config.ts names no COURSES bucket");
  return name;
}
// cf's error code for a key the bucket does not hold.
const NO_SUCH_KEY = "[10007]";

const local = process.argv.includes("--local");

function contentType(key: string): string {
  if (key.endsWith(".json")) return "application/json";
  if (key.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (key.endsWith(".tar.gz")) return "application/gzip";
  return "application/octet-stream";
}

function cf(args: string[]) {
  const command = ["r2", "objects", ...args, "--bucket-name", BUCKET];
  if (local) command.push("--local");
  const result = spawnSync("cf", command, { cwd: APP, encoding: "utf8" });
  return {
    ok: result.status === 0,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

function liveFolders(): Set<string> {
  const result = cf(["get", INDEX_KEY]);
  if (!result.ok && result.stderr.includes(NO_SUCH_KEY)) return new Set();
  if (!result.ok) throw new Error(`reading ${INDEX_KEY}: ${result.stderr}`);
  const cards: Card[] = JSON.parse(result.stdout);
  return new Set(
    cards.flatMap((card) => [
      `courses/${card.slug}/${card.pack}`,
      `courses/${card.slug}/${card.content}`,
    ]),
  );
}

function put(object: BucketObject, scratch: string) {
  const file = join(scratch, "body");
  writeFileSync(file, object.body);
  const result = cf([
    "put",
    object.key,
    "--file",
    file,
    "--content-type",
    contentType(object.key),
  ]);
  if (!result.ok) throw new Error(`writing ${object.key}: ${result.stderr}`);
}

const scratch = mkdtempSync(join(tmpdir(), "publish-"));
try {
  const live = revisions(COURSES);
  const published = liveFolders();
  for (const folder of live.flatMap((item) => item.folders)) {
    if (published.has(folder.dir)) continue;
    for (const object of folder.objects) put(object, scratch);
    console.log(`published ${folder.dir}`);
  }
  put(index(live), scratch);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
