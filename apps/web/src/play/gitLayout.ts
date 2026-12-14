import { headCommit, referenced, type Repo } from "@learn/course/git";

/** Depth runs along x, as in `git log --graph` turned on its side; each branch keeps
 * its lane on y, so a command moves few commits. */
export const COLUMN = 72;
export const RADIUS = 14;
const LANE = 2 * RADIUS + 24;
const LABEL = 22;
const PAD_X = 48;
const PAD_Y = 12;
const CHAR = 7.4;

export type Label = {
  name: string;
  kind: "branch" | "tag" | "head";
  current: boolean;
  width: number;
};

export type Point = { x: number; y: number };

export type Node = Point & {
  id: string;
  parents: string[];
  referenced: boolean;
  head: boolean;
  labels: Label[];
};

export type Layout = {
  nodes: Node[];
  /** Each label's top-left corner, by `name` for branches and tags and `HEAD`. */
  labels: Map<string, Point>;
  width: number;
  height: number;
};

function labelsAt(repo: Repo): Map<string, Label[]> {
  const at = new Map<string, Label[]>();
  const add = (id: string, label: Omit<Label, "width">) =>
    at.set(id, [
      ...(at.get(id) ?? []),
      { ...label, width: label.name.length * CHAR + 16 },
    ]);
  const current = "branch" in repo.head ? repo.head.branch : undefined;
  for (const [name, id] of Object.entries(repo.branches))
    add(id, { name, kind: "branch", current: name === current });
  for (const [name, id] of Object.entries(repo.tags))
    add(id, { name, kind: "tag", current: false });
  if (!("branch" in repo.head))
    add(repo.head.commit, { name: "HEAD", kind: "head", current: true });
  return at;
}

/** Lanes go to first-parent chains: main's first, then each branch, tag and a detached
 * HEAD in order, then unreferenced commits, newest first. */
function lanes(repo: Repo): Map<string, number> {
  const parents = new Map(repo.commits.map((c) => [c.id, c.parents]));
  const lane = new Map<string, number>();
  let next = 0;
  const claim = (tip: string) => {
    let id: string | undefined = tip;
    let took = false;
    while (id !== undefined && !lane.has(id)) {
      lane.set(id, next);
      took = true;
      id = parents.get(id)?.[0];
    }
    if (took) next += 1;
  };
  const { main, ...others } = repo.branches;
  if (main) claim(main);
  Object.values(others).forEach(claim);
  Object.values(repo.tags).forEach(claim);
  claim(headCommit(repo));
  repo.commits.toReversed().forEach(({ id }) => claim(id));
  return lane;
}

export function layout(repo: Repo): Layout {
  const depth = new Map<string, number>();
  for (const { id, parents } of repo.commits)
    depth.set(id, Math.max(-1, ...parents.map((p) => depth.get(p)!)) + 1);
  const lane = lanes(repo);
  const labels = labelsAt(repo);
  const laneCount = Math.max(...lane.values()) + 1;
  const tallest = Array.from({ length: laneCount }, () => 0);
  for (const { id } of repo.commits) {
    const row = lane.get(id)!;
    tallest[row] = Math.max(tallest[row]!, labels.get(id)?.length ?? 0);
  }
  const tops = [PAD_Y];
  tallest.forEach((count, row) => tops.push(tops[row]! + LANE + count * LABEL));
  const live = referenced(repo);
  const head = headCommit(repo);
  const nodes = repo.commits.map(({ id, parents }) => ({
    id,
    parents,
    x: PAD_X + depth.get(id)! * COLUMN,
    y: tops[lane.get(id)!]! + RADIUS + 6,
    referenced: live.has(id),
    head: id === head,
    labels: labels.get(id) ?? [],
  }));
  const placed = new Map<string, Point>();
  for (const node of nodes)
    node.labels.forEach((label, at) =>
      placed.set(label.name, {
        x: node.x - label.width / 2,
        y: node.y + RADIUS + 6 + at * LABEL,
      }),
    );
  const widest = Math.max(
    0,
    ...nodes.flatMap((node) => node.labels.map((label) => label.width / 2)),
  );
  return {
    nodes,
    labels: placed,
    width:
      Math.max(...nodes.map((node) => node.x)) + Math.max(PAD_X, widest + 8),
    height: tops[laneCount]! + PAD_Y,
  };
}
