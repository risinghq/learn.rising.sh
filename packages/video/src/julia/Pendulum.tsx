import { Curve, curvePath, type Point } from "../kit/Plot.tsx";
import { Graph } from "../kit/Graph.tsx";
import { appears, lights, morphs, rises, stroke } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Source } from "../kit/Code.tsx";
import styles from "./Pendulum.module.css";
import { swing } from "./pendulum.ts";
import { at } from "./storyboard.ts";

const PIVOT = { x: 1420, y: 150 };
const ROD = 430;

const first = swing(1);
/** A start that is further out, by enough to see. */
const second = swing(1.15);

const place = (angle: number, length = ROD): Point => [
  PIVOT.x + length * Math.sin(angle),
  PIVOT.y + length * Math.cos(angle),
];
const last = (angles: number[]) => angles[angles.length - 1];

/** The stretch between the two ends, a little outside the bobs. */
const between = Array.from({ length: 13 }, (_, step) => {
  const share = step / 12;
  return place(last(first) * (1 - share) + last(second) * share, ROD + 62);
});

/** A rod with a weight, that swings through the angles evenly in time. */
function Weight(props: {
  angles: number[];
  class?: string;
  rises: number;
  starts: number;
  lasts: number;
}) {
  const start = () => place(props.angles[0]);
  const places = () => props.angles.slice(1).map((angle) => place(angle));

  return (
    <g class={props.class} ref={rises(props.rises)}>
      <line
        class={styles.rod}
        x1={PIVOT.x}
        y1={PIVOT.y}
        x2={start()[0]}
        y2={start()[1]}
        ref={morphs(
          props.starts,
          props.lasts,
          places().map(([x2, y2]) => ({ x2, y2 })),
        )}
      />
      <circle
        class={styles.bob}
        cx={start()[0]}
        cy={start()[1]}
        r="32"
        ref={morphs(
          props.starts,
          props.lasts,
          places().map(([cx, cy]) => ({ cx, cy })),
        )}
      />
    </g>
  );
}

/** "how much that answer changes if you start a tiny bit further out" */
export function Pendulum() {
  const bridges = at("1b", 4.3);

  return (
    <>
      <Graph width={1920} height={900} class={styles.swings}>
        <Weight
          angles={second}
          class={styles.further}
          rises={at("1b", 2.2)}
          starts={at("1b", 2.9)}
          lasts={1.4}
        />
        <Weight
          angles={first}
          rises={at("1a", 1.4)}
          starts={at("1a", 3.8)}
          lasts={1.9}
        />
        <circle class={styles.pivot} cx={PIVOT.x} cy={PIVOT.y} r="14" />
        <Curve
          tone="orange"
          path={curvePath(between)}
          ref={[appears(bridges), stroke(bridges, 0.5).draws]}
        />
      </Graph>
      <Note class={styles.start} ref={rises(at("1a", 2.9))}>
        starts at 1
      </Note>
      <Note class={styles.end} ref={rises(at("1a", 5.5))}>
        <Source ref={lights(at("1b", 0.9), 0.25)}>ends at -0.9992</Source>
      </Note>
      <Note class={styles.derivative} ref={rises(at("1b", 5.2))}>
        The derivative: how much the end moves
      </Note>
    </>
  );
}
