import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { BucketObject } from "@learn/course/build";
import config from "../cloudflare.config";

export const APP = fileURLToPath(new URL("..", import.meta.url));
const BUCKET: string = bucketName(config.worker.env.COURSES.name);

function bucketName(name: string | undefined): string {
  if (!name) throw new Error("cloudflare.config.ts names no COURSES bucket");
  return name;
}
// cf's error code for a key the bucket does not hold.
const NO_SUCH_KEY = "[10007]";

/** Undefined when the bucket does not hold the key. */
export function read(key: string): string | undefined {
  const command = ["r2", "objects", "get", key, "--bucket-name", BUCKET];
  const result = spawnSync("cf", command, { cwd: APP, encoding: "utf8" });
  if (result.status === 0) return result.stdout;
  if (result.stderr.includes(NO_SUCH_KEY)) return undefined;
  throw new Error(`reading ${key}: ${result.stderr}`);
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

export async function putAll(objects: BucketObject[]): Promise<void> {
  const scratch = mkdtempSync(join(tmpdir(), "bucket-"));
  const waiting = [...objects.entries()];
  const upload = async (): Promise<void> => {
    const next = waiting.shift();
    if (!next) return;
    await put(next[1], join(scratch, `body-${next[0]}`));
    return upload();
  };
  try {
    await Promise.all(Array.from({ length: UPLOADS }, upload));
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
