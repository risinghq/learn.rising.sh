/** Boxes joined by wires, and what travels along them. All of it lies in a `Graph`. */
import styles from "./Diagram.module.css";
import { type Tone, Track } from "./Graph.tsx";
import {
  appears,
  follows,
  type Motion,
  type Motions,
  stroke,
  vanishes,
} from "./motion.ts";
import { curvePath, type Point } from "./Plot.tsx";

const HEIGHT = 104;
const SAMPLES = 16;

/** A named part, centred on `x` and `y`. */
export function Box(props: {
  x: number;
  y: number;
  width: number;
  ref?: Motions;
  children: string;
}) {
  return (
    <g class={styles.box} ref={props.ref}>
      <rect
        class={styles.shape}
        x={props.x - props.width / 2}
        y={props.y - HEIGHT / 2}
        width={props.width}
        height={HEIGHT}
        rx="22"
      />
      <text class={styles.name} x={props.x} y={props.y + 13}>
        {props.children}
      </text>
    </g>
  );
}

/** The points of a wire that leaves and lands level. */
export function wire([x1, y1]: Point, [x2, y2]: Point): Point[] {
  const middle = (x1 + x2) / 2;

  return Array.from({ length: SAMPLES + 1 }, (_, index) => {
    const t = index / SAMPLES;
    const rest = 1 - t;
    const ends = [rest ** 3, t ** 3];
    const bends = 3 * rest * t;
    return [
      ends[0] * x1 + bends * middle + ends[1] * x2,
      (ends[0] + bends * rest) * y1 + (ends[1] + bends * t) * y2,
    ];
  });
}

export function Wire(props: {
  points: Point[];
  tone?: Tone;
  starts: number;
  lasts: number;
  /** What it does once it is drawn. */
  then?: Motion[];
}) {
  return (
    <Track
      path={curvePath(props.points)}
      tone={props.tone ?? "violet"}
      class={styles.wire}
      ref={[
        appears(props.starts),
        stroke(props.starts, props.lasts).draws,
        ...(props.then ?? []),
      ]}
    />
  );
}

/** A dot that goes along the points once, and is gone when it lands. */
export function Request(props: {
  points: Point[];
  starts: number;
  lasts: number;
}) {
  const first = () => props.points[0];
  const poses = () =>
    props.points
      .slice(1)
      .map(([x, y]) => ({ x: x - first()[0], y: y - first()[1] }));

  return (
    <circle
      class={styles.request}
      cx={first()[0]}
      cy={first()[1]}
      r="10"
      ref={[
        appears(props.starts),
        follows(props.starts, props.lasts, poses()),
        vanishes(props.starts + props.lasts),
      ]}
    />
  );
}
