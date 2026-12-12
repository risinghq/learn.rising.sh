// A workspace is the folder that holds a learner's exercises of one course, one directory each,
// named after its exercise. Its `.rising.json` names the course and the revision the exercises
// were made from, so `rising test` grades them against the same checks offline. The marker sits
// above the exercises, never inside one: a git exercise is a repository whose status it would
// change.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, sep } from "node:path";

const MARKER = ".rising.json";

export type Workspace = { root: string; course: string; revision: string };

function read(root: string): Workspace | undefined {
  const path = join(root, MARKER);
  if (!existsSync(path)) return undefined;
  const data = JSON.parse(readFileSync(path, "utf8")) as {
    course: string;
    revision: string;
  };
  return { root, course: data.course, revision: data.revision };
}

/** The workspace around `from`: the nearest folder, from it up, that holds a marker. */
export function around(from: string): Workspace | undefined {
  let place = from;
  for (;;) {
    const found = read(place);
    if (found) return found;
    const parent = dirname(place);
    if (parent === place) return undefined;
    place = parent;
  }
}

/** The exercise directory name `from` is in, below the workspace root. */
export function exerciseAt(
  workspace: Workspace,
  from: string,
): string | undefined {
  const path = relative(workspace.root, from);
  if (path === "" || path.startsWith("..") || isAbsolute(path))
    return undefined;
  return path.split(sep)[0];
}

/**
 * Where course `slug`'s workspace is, seen from `from`: the one around it, a sibling of another
 * course's workspace, or `./<slug>`. Its revision is undefined until the marker is written.
 */
export function placeFor(slug: string, from: string): Workspace {
  const near = around(from);
  if (near && near.course === slug) return near;
  const root = near ? join(dirname(near.root), slug) : join(from, slug);
  return read(root) ?? { root, course: slug, revision: "" };
}

export function save(workspace: Workspace): void {
  mkdirSync(workspace.root, { recursive: true });
  const data = { course: workspace.course, revision: workspace.revision };
  writeFileSync(
    join(workspace.root, MARKER),
    JSON.stringify(data, null, 2) + "\n",
  );
}
