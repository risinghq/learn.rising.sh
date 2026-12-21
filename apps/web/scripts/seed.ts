// Writes every course to the local bucket. `cf r2 objects put --local` starts a runtime per
// object; this starts one.
import { fileURLToPath } from "node:url";
import { index, revisions } from "@learn/course/build";
import { Miniflare } from "miniflare";
import config from "../cloudflare.config";

const COURSES = fileURLToPath(new URL("../../../courses", import.meta.url));
// The state directory cf and the Cloudflare Vite plugin read.
const STATE = fileURLToPath(
  new URL("../.cloudflare/state/v3", import.meta.url),
);

const miniflare = new Miniflare({
  cf: false,
  resourcePersistencePath: STATE,
  workers: [
    {
      config: {
        name: "seed",
        compatibilityDate: config.worker.compatibilityDate,
        manifest: {
          mainModule: "seed.mjs",
          modules: {
            "seed.mjs": { type: "esm", contents: "export default {}" },
          },
        },
        env: { COURSES: config.worker.env.COURSES },
      },
    },
  ],
});
try {
  const live = revisions(COURSES);
  const objects = live.flatMap((item) =>
    item.folders.flatMap((folder) => folder.objects),
  );
  objects.push(index(live));
  const bucket = await miniflare.getR2Bucket("COURSES");
  await Promise.all(
    objects.map(({ key, body, type }) =>
      bucket.put(key, body, { httpMetadata: { contentType: type } }),
    ),
  );
  console.log(`seeded ${objects.length} objects`);
} finally {
  await miniflare.dispose();
}
