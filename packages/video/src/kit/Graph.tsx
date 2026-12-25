/** The parts of a commit graph. Positions are pixels of the graph's own size. */
import type { JSX } from "@solidjs/web";
import type { Motions } from "./motion.ts";
import styles from "./Graph.module.css";

export type Tone = "main" | "violet" | "mauve" | "orange";

export function Graph(props: {
  width: number;
  height: number;
  class?: string;
  ref?: Motions;
  children: JSX.Element;
}) {
  return (
    <svg
      class={[styles.graph, props.class]}
      ref={props.ref}
      width={props.width}
      height={props.height}
      viewBox={`0 0 ${props.width} ${props.height}`}
    >
      {props.children}
    </svg>
  );
}

/** Any line that a pen can draw. */
export function Track(props: {
  path: string;
  tone: Tone;
  class?: string;
  ref?: Motions;
}) {
  return (
    <path
      class={[styles.track, styles[props.tone], props.class]}
      ref={props.ref}
      pathLength="1000"
      d={props.path}
    />
  );
}

interface LineShape {
  from: number;
  to: number;
  y: number;
}

/** A line's `d`, for a scene that reshapes it. */
export const linePath = ({ from, to, y }: LineShape) => `M${from} ${y}H${to}`;

/** A straight stretch of a branch. */
export function Line(
  props: LineShape & {
    tone?: Tone;
    ref?: Motions;
  },
) {
  return (
    <Track path={linePath(props)} tone={props.tone ?? "main"} ref={props.ref} />
  );
}

interface BranchShape extends LineShape {
  lane: number;
  /** Width of each of the two curves. */
  bend?: number;
}

const BEND = 190;

/** A branch's `d`, for a scene that reshapes it. */
export function branchPath({ from, to, y, lane, bend = BEND }: BranchShape) {
  const leave = bend * 0.53;
  const land = bend * 0.36;

  return [
    `M${from} ${y}`,
    `C${from + leave} ${y} ${from + land} ${lane} ${from + bend} ${lane}`,
    `H${to - bend}`,
    `C${to - land} ${lane} ${to - leave} ${y} ${to} ${y}`,
  ].join("");
}

/** The share of a branch that lies before `x`, a point on its lane. */
export function shareAt(shape: BranchShape, x: number) {
  const { from, to, y, lane, bend = BEND } = shape;
  const curve = Math.hypot(bend, lane - y) * 1.05;
  const straight = to - from - 2 * bend;

  return (curve + x - from - bend) / (2 * curve + straight);
}

/** A branch that leaves the line at `y`, runs along `lane` and merges back. */
export function Branch(
  props: BranchShape & {
    tone: Tone;
    ref?: Motions;
  },
) {
  return <Track path={branchPath(props)} tone={props.tone} ref={props.ref} />;
}

export function Commit(props: {
  x: number;
  y: number;
  tone?: Tone;
  radius?: number;
  ref?: Motions;
}) {
  return (
    <circle
      class={[styles.commit, styles[props.tone ?? "main"]]}
      ref={props.ref}
      cx={props.x}
      cy={props.y}
      r={props.radius ?? 23}
    />
  );
}

export function Label(props: {
  x: number;
  y: number;
  ref?: Motions;
  children: string;
}) {
  return (
    <text class={styles.label} ref={props.ref} x={props.x} y={props.y}>
      {props.children}
    </text>
  );
}

/** The name of a branch, centred over the commit it points to. */
export function Pointer(props: {
  x: number;
  y: number;
  ref?: Motions;
  children: string;
}) {
  return (
    <g ref={props.ref}>
      <rect
        class={styles.pointer}
        x={props.x - 85}
        y={props.y}
        width="170"
        height="74"
        rx="18"
      />
      <text class={styles.pointerName} x={props.x} y={props.y + 52}>
        {props.children}
      </text>
    </g>
  );
}
