import { Card } from "../kit/Card.tsx";
import { Graph } from "../kit/Graph.tsx";
import { appears, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import {
  Axis,
  Curve,
  curvePath,
  plane,
  type Point,
  traces,
} from "../kit/Plot.tsx";
import styles from "./Spikes.module.css";
import { at } from "./storyboard.ts";

const place = plane({
  x: [0, 1],
  y: [0, 1],
  left: 70,
  top: 150,
  width: 1450,
  height: 430,
});

const PEAKS = [
  { x: 0.22, height: 0.6 },
  { x: 0.52, height: 0.75 },
  { x: 0.86, height: 0.95 },
];

/** A drawing, not a measurement: slow moments that rise fast and fade. */
const slowness = (x: number) =>
  0.08 +
  0.012 * Math.sin(x * 140) +
  0.01 * Math.sin(x * 61) +
  PEAKS.reduce((sum, peak) => {
    const width = x < peak.x ? 0.008 : 0.03;
    return sum + peak.height * Math.exp(-(((x - peak.x) / width) ** 2));
  }, 0) *
    0.9;

const line: Point[] = Array.from({ length: 401 }, (_, index) =>
  place([index / 400, slowness(index / 400)]),
);

/** "the cause was usually a new photo from Justin Bieber" */
export function Spikes() {
  const start = at("2a", 0.4);

  return (
    <Card
      title="How long Instagram takes to answer"
      class={styles.card}
      ref={rises(at("2a", 0.1), 30)}
    >
      <Graph width={1600} height={660} class={styles.graph}>
        <Axis from={place([0, 0])} to={place([1, 0])} />
        <Curve
          path={curvePath(line)}
          ref={[appears(start), traces(line, start, 6)]}
        />
      </Graph>
      <Note class={styles.photo} ref={rises(at("2b", 1.6))}>
        A new photo from Justin Bieber
      </Note>
    </Card>
  );
}
