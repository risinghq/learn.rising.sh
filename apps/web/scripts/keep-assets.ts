// Copies the built scripts, styles and fonts to the bucket, where the Worker finds them once a
// later deploy has dropped them. Run it between the build and the deploy.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { assetKey, assetType } from "@learn/course/layout";
import { APP, putAll } from "./bucket";

const BUILT = join(APP, ".cloudflare/output/v1/workers/default/assets/assets");

const objects = readdirSync(BUILT).map((name) => {
  const type = assetType(name);
  if (!type) throw new Error(`layout.ts names no content type for ${name}`);
  return { key: assetKey(name), body: readFileSync(join(BUILT, name)), type };
});
await putAll(objects);
console.log(`kept ${objects.length} assets`);
