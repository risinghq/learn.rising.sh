// A revision folder never changes, so only folders the live index does not name are uploaded.
// The index goes last: until it is written, readers see the previous revisions whole.
import { fileURLToPath } from "node:url";
import { index, revisions } from "@learn/course/build";
import { folderKey, INDEX_KEY } from "@learn/course/layout";
import type { Card } from "@learn/course/types";
import { putAll, read } from "./bucket";

const COURSES = fileURLToPath(new URL("../../../courses", import.meta.url));

function liveFolders(): Set<string> {
  const cards: Card[] = JSON.parse(read(INDEX_KEY) ?? "[]");
  return new Set(
    cards.flatMap((card) => [
      folderKey(card.slug, card.pack),
      folderKey(card.slug, card.content),
    ]),
  );
}

const live = revisions(COURSES);
const published = liveFolders();
const fresh = live
  .flatMap((item) => item.folders)
  .filter((folder) => !published.has(folder.dir));
await putAll(fresh.flatMap((folder) => folder.objects));
for (const folder of fresh) console.log(`published ${folder.dir}`);
await putAll([index(live)]);
