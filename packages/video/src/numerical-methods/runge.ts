/** Runge's example: a smooth function that a polynomial through equal points misses. */
import { curvePath, plane, type Point } from "../kit/Plot.tsx";

const WIDE = { left: 260, top: 150, width: 1400, height: 690 };
const SAMPLES = 400;

const measured = (x: number) => 1 / (1 + 25 * x * x);

/** `count` points from -1 to 1, all the same distance apart. */
export const equalPoints = (count: number) =>
  Array.from({ length: count }, (_, i) => -1 + (2 * i) / (count - 1));

/** `count` points from -1 to 1 that crowd towards both ends. */
export const crowdedPoints = (count: number) =>
  Array.from(
    { length: count },
    (_, i) => -Math.cos(((2 * i + 1) * Math.PI) / (2 * count)),
  );

/** The polynomial through the measured points at `xs`. */
const polynomial = (xs: number[]) => (x: number) =>
  xs.reduce(
    (total, xi) =>
      total +
      xs.reduce(
        (term, xj) => (xj === xi ? term : (term * (x - xj)) / (xi - xj)),
        measured(xi),
      ),
    0,
  );

const sample = (f: (x: number) => number): Point[] =>
  Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const x = -1 + (2 * i) / SAMPLES;
    return [x, f(x)];
  });

export interface Picture {
  /** The polynomial through the points. */
  curve: string;
  /** What is being measured. */
  truth: string;
  points: Point[];
}

type Range = readonly [low: number, high: number];

/** Draw the points and both curves, with the values of `range` in view. */
export function picture(xs: number[], range?: Range, box = WIDE): Picture {
  const curve = sample(polynomial(xs));
  const heights = curve.map(([, y]) => y);
  const fitted: Range = [
    Math.min(-0.25, ...heights),
    Math.max(1.15, ...heights),
  ];
  const place = plane({
    x: [-1, 1],
    y: range ?? fitted,
    ...box,
  });

  return {
    curve: curvePath(curve.map(place)),
    truth: curvePath(sample(measured).map(place)),
    points: xs.map((x) => place([x, measured(x)])),
  };
}

/** Each number of `from` on its way to the same one of `to`, `share` of 1 done. */
export const between = (from: number[], to: number[], share: number) =>
  from.map((start, i) => start + (to[i] - start) * share);

/** Shares from just above 0 to 1 that start and stop gently. */
export const gently = (steps: number) =>
  Array.from({ length: steps }, (_, i) => {
    const time = (i + 1) / steps;
    return time * time * (3 - 2 * time);
  });
