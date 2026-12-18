// A revision folder never changes, so only folders the live index does not name are uploaded.
// The index goes last: until it is written, readers see the previous revisions whole.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { index, revisions, type BucketObject } from "@learn/course/build";
import { folderKey, INDEX_KEY } from "@learn/course/layout";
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
      folderKey(card.slug, card.pack),
      folderKey(card.slug, card.content),
    ]),
  );
}

function put(object: BucketObject, file: string): Promise<void> {
  writeFileSync(file, object.body);
  const command = [
    "r2",
    "objects",
    "put",
    object.key,
    "--bucket-name",
    BUCKET,
    "--file",
    file,
    "--content-type",
    object.type,
  ];
  if (local) command.push("--local");
  return new Promise((resolve, reject) => {
    const child = spawn("cf", command, { cwd: APP });
    let stderr = "";
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (status) =>
      status === 0
        ? resolve()
        : reject(new Error(`writing ${object.key}: ${stderr}`)),
    );
  });
}

// Each cf call is a process that takes a second or more, so objects upload in parallel.
const UPLOADS = 8;

function putAll(objects: BucketObject[], scratch: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let next = 0;
    let running = 0;
    const launch = () => {
      if (next === objects.length && running === 0) resolve();
      while (running < UPLOADS && next < objects.length) {
        const id = next++;
        running++;
        put(objects[id] as BucketObject, join(scratch, `body-${id}`)).then(
          () => {
            running--;
            launch();
          },
          reject,
        );
      }
    };
    launch();
  });
}

const scratch = mkdtempSync(join(tmpdir(), "publish-"));
try {
  const live = revisions(COURSES);
  const published = liveFolders();
  const fresh = live
    .flatMap((item) => item.folders)
    .filter((folder) => !published.has(folder.dir));
  await putAll(
    fresh.flatMap((folder) => folder.objects),
    scratch,
  );
  for (const folder of fresh) console.log(`published ${folder.dir}`);
  await putAll([index(live)], scratch);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
