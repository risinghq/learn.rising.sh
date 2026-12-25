/** Curves of real numbers. A plane turns values into pixels of a `Graph`. */
import { type Tone, Track } from "./Graph.tsx";
import { follows, type Motion, type Motions } from "./motion.ts";
import styles from "./Plot.module.css";

export type Point = readonly [x: number, y: number];
type Range = readonly [low: number, high: number];

const scale =
  ([low, high]: Range, [start, end]: Range) =>
  (value: number) =>
    start + ((value - low) / (high - low)) * (end - start);

/** `x` and `y` are the values at the edges of the pixel box. The y axis points up. */
export function plane(shape: {
  x: Range;
  y: Range;
  left: number;
  top: number;
  width: number;
  height: number;
}) {
  const { left, top, width, height } = shape;
  const across = scale(shape.x, [left, left + width]);
  const up = scale(shape.y, [top + height, top]);

  return ([x, y]: Point): Point => [across(x), up(y)];
}

export const curvePath = (points: Point[]) =>
  `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}`;

/** The share of a curve that lies before each of its points. */
function sharesOf(points: Point[]) {
  const lengths = [0];
  points.slice(1).forEach(([x, y], index) => {
    const [px, py] = points[index];
    lengths.push(lengths[index] + Math.hypot(x - px, y - py));
  });
  return lengths.map((length) => length / lengths[lengths.length - 1]);
}

/** Draw a curve in step with whatever visits the same points evenly in time. */
export const traces = (
  points: Point[],
  start: number,
  duration: number,
): Motion =>
  follows(
    start,
    duration,
    sharesOf(points).map((share) => ({ strokeDashoffset: 1000 * (1 - share) })),
  );

export function Curve(props: { path: string; tone?: Tone; ref?: Motions }) {
  return (
    <Track
      path={props.path}
      tone={props.tone ?? "main"}
      class={styles.curve}
      ref={props.ref}
    />
  );
}

/** A thin line that values are read against. */
export function Axis(props: { from: Point; to: Point; ref?: Motions }) {
  return (
    <path
      class={styles.axis}
      ref={props.ref}
      d={curvePath([props.from, props.to])}
    />
  );
}
