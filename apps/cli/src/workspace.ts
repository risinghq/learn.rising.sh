import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, sep } from "node:path";
import { isName } from "@learn/course/layout";
import { Fail } from "./fail";

const MARKER = ".rising.json";

export type Workspace = { root: string; course: string; revision: string };

function read(root: string): Workspace | undefined {
  const path = join(root, MARKER);
  if (!existsSync(path)) return undefined;
  const { course, revision } = parse(readFileSync(path, "utf8"));
  if (!isName(course) || !(revision === "" || isName(revision)))
    throw new Fail(`${path} is damaged. Delete it and pull an exercise again.`);
  return { root, course, revision };
}

type Marker = { course: string; revision: string };

/** isName rejects what JSON.parse gave that is not a string. */
function parse(text: string): Marker {
  try {
    return (JSON.parse(text) as Marker | null) ?? { course: "", revision: "" };
  } catch {
    return { course: "", revision: "" };
  }
}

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
 * The workspace around `from`, a sibling of another course's workspace, or `./<slug>`. Its
 * revision is empty until the marker is written.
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
