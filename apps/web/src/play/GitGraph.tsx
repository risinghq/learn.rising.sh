import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { headCommit, type Repo } from "@learn/course/git";
import { COLUMN, layout, RADIUS, type Layout, type Point } from "./gitLayout";
import styles from "./GitPlayground.module.css";

const MOVE_MS = 350;
const BIRTH_MS = 450;
const STAGGER_MS = 250;

type Placed = Point & { scale: number };

type Frame = { nodes: Map<string, Placed>; labels: Map<string, Point> };

const settled = (to: Layout): Frame => ({
  nodes: new Map(to.nodes.map(({ id, x, y }) => [id, { x, y, scale: 1 }])),
  labels: to.labels,
});

const easeOut = (t: number) => 1 - (1 - t) ** 4;
/** Overshoots by about 10% before it settles, so a new commit pops out of its parent. */
const easeBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const progress = (elapsed: number, delay: number, ms: number) =>
  Math.min(1, Math.max(0, (elapsed - delay) / ms));
const mix = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

type Track = { from: Point; to: Point; delay: number; born: boolean };

/** Glides every commit and label from `from` to `to`. A new commit grows out of its
 * first parent; several new commits, such as a rebase's copies, come one after another. */
function animate(
  from: Frame,
  to: Layout,
  draw: (frame: Frame) => void,
): () => void {
  const births = to.nodes.filter((node) => !from.nodes.has(node.id));
  const stagger = births.length > 1 ? STAGGER_MS : 0;
  const target = new Map(to.nodes.map((node) => [node.id, node]));
  const nodes = new Map<string, Track>();
  for (const node of to.nodes) {
    const was = from.nodes.get(node.id);
    const born = births.indexOf(node);
    const parent = node.parents[0];
    const origin =
      was ??
      (parent ? (from.nodes.get(parent) ?? target.get(parent)) : undefined) ??
      node;
    nodes.set(node.id, {
      from: origin,
      to: node,
      delay: born < 0 ? 0 : born * stagger,
      born: born >= 0,
    });
  }
  const labels = new Map<string, Track>();
  for (const node of to.nodes)
    for (const label of node.labels) {
      const end = to.labels.get(label.name)!;
      labels.set(label.name, {
        from: from.labels.get(label.name) ?? end,
        to: end,
        delay: nodes.get(node.id)!.delay,
        born: false,
      });
    }
  const total = Math.max(MOVE_MS, (births.length - 1) * stagger + BIRTH_MS);
  const started = performance.now();
  let request = 0;
  const step = (now: number) => {
    const elapsed = now - started;
    const placed = new Map<string, Placed>();
    for (const [id, track] of nodes) {
      const t = progress(elapsed, track.delay, track.born ? BIRTH_MS : MOVE_MS);
      placed.set(id, {
        ...mix(track.from, track.to, easeOut(t)),
        scale: track.born ? easeBack(t) : 1,
      });
    }
    const points = new Map<string, Point>();
    for (const [name, track] of labels)
      points.set(
        name,
        mix(
          track.from,
          track.to,
          easeOut(progress(elapsed, track.delay, MOVE_MS)),
        ),
      );
    draw({ nodes: placed, labels: points });
    if (elapsed < total) request = requestAnimationFrame(step);
  };
  request = requestAnimationFrame(step);
  return () => cancelAnimationFrame(request);
}

function describe(repo: Repo): string {
  const refs = Object.entries(repo.branches).map(
    ([name, id]) => `${name} at ${id}`,
  );
  const head =
    "branch" in repo.head
      ? `HEAD on ${repo.head.branch}`
      : `HEAD detached at ${headCommit(repo)}`;
  return `${repo.commits.length} commits; ${[...refs, head].join(", ")}`;
}

/** An edge runs along the lower of its two lanes and turns within one column of the
 * upper end, so it never crosses the labels stacked under a node. */
function edge(child: Point, parent: Point): string {
  if (Math.abs(child.y - parent.y) < 0.5)
    return `M${parent.x} ${parent.y}H${child.x}`;
  const span = Math.min(COLUMN, Math.abs(child.x - parent.x));
  const curve = (from: Point, to: Point) =>
    `C${from.x + span / 2} ${from.y} ${to.x - span / 2} ${to.y} ${to.x} ${to.y}`;
  if (child.y > parent.y) {
    const turn = { x: parent.x + span, y: child.y };
    return `M${parent.x} ${parent.y}${curve(parent, turn)}H${child.x}`;
  }
  const turn = { x: child.x - span, y: parent.y };
  return `M${parent.x} ${parent.y}H${turn.x}${curve(turn, child)}`;
}

export function GitGraph(props: {
  repo: Repo;
  label: string;
  /** Off for a graph that only shows a goal. */
  motion?: boolean;
  onLayout?: (shown: Layout) => void;
}) {
  const target = createMemo(() => layout(props.repo));
  const byId = createMemo(
    () => new Map(target().nodes.map((node) => [node.id, node])),
  );
  const ids = createMemo(() => target().nodes.map((node) => node.id));
  const edges = createMemo(() =>
    target().nodes.flatMap((node) =>
      node.parents.map((parent) => `${node.id} ${parent}`),
    ),
  );
  const labelInfo = createMemo(
    () =>
      new Map(
        target().nodes.flatMap((node) =>
          node.labels.map((label) => [label.name, label] as const),
        ),
      ),
  );
  const labels = createMemo(() => [...labelInfo().keys()]);
  const [frame, setFrame] = createSignal<Frame>();
  /** The frame on screen, where the next animation starts; the animation owns it. */
  let shown: Frame | undefined;
  const show = (next: Frame) => {
    shown = next;
    setFrame(next);
  };

  createEffect(
    () => ({ next: target(), motion: props.motion }),
    ({ next, motion }) => {
      props.onLayout?.(next);
      const still =
        !motion ||
        !shown ||
        matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) {
        show(settled(next));
        return;
      }
      return animate(shown!, next, show);
    },
  );

  const at = (id: string): Placed =>
    frame()?.nodes.get(id) ?? { ...byId().get(id)!, scale: 1 };
  const labelAt = (name: string): Point =>
    frame()?.labels.get(name) ?? target().labels.get(name)!;

  return (
    <svg
      class={styles.graph}
      viewBox={`0 0 ${target().width} ${target().height}`}
      width={target().width}
      height={target().height}
      role="img"
      aria-label={`${props.label}: ${describe(props.repo)}`}
    >
      <For each={edges()}>
        {(pair) => {
          const [child, parent] = pair.split(" ") as [string, string];
          return (
            <path
              class={styles.edge}
              data-faded={!byId().get(child)?.referenced || undefined}
              d={edge(at(child), at(parent))}
            />
          );
        }}
      </For>
      <For each={ids()}>
        {(id) => (
          <g
            class={styles.commit}
            data-faded={!byId().get(id)?.referenced || undefined}
            data-head={byId().get(id)?.head || undefined}
            transform={`translate(${at(id).x} ${at(id).y}) scale(${Math.max(0, at(id).scale)})`}
          >
            <circle r={RADIUS} />
            <text dy="0.35em">{id}</text>
          </g>
        )}
      </For>
      <For each={labels()}>
        {(name) => (
          <Show when={labelInfo().get(name)}>
            {(label) => (
              <g
                class={styles.ref}
                data-kind={label().kind}
                data-current={label().current || undefined}
                transform={`translate(${labelAt(name).x} ${labelAt(name).y})`}
              >
                <rect width={label().width} height={18} rx={9} />
                <text x={label().width / 2} y={9} dy="0.35em">
                  {name}
                </text>
              </g>
            )}
          </Show>
        )}
      </For>
    </svg>
  );
}
