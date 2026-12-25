import { Code, Source } from "../kit/Code.tsx";
import { Card } from "../kit/Card.tsx";
import { Graph } from "../kit/Graph.tsx";
import {
  appears,
  fadesOut,
  follows,
  glows,
  type Motion,
  moves,
  rises,
  vanishes,
} from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Axis, Curve, curvePath, plane, traces } from "../kit/Plot.tsx";
import { Stack } from "../kit/Stack.tsx";
import { euler, leapfrog, swing } from "./simulate.ts";
import styles from "./Spring.module.css";
import { at } from "./storyboard.ts";

const WALL = 330;
const REST = 960;
const REACH = 130;

const RUNS = {
  first: {
    track: swing(euler, 0.1, 200),
    starts: at("1b"),
    lasts: 6.4,
  },
  smaller: {
    track: swing(euler, 0.05, 800),
    starts: at("1d", 2.1),
    lasts: 6.2,
  },
  leapfrog: {
    track: swing(leapfrog, 0.1, 200),
    starts: at("2a", 1.35),
    lasts: 3.6,
  },
};
type Run = (typeof RUNS)[keyof typeof RUNS];

/** Before the program runs, the mass swings as it should: 4 times, then it is at 1. */
const before = Array.from({ length: 201 }, (_, i) =>
  Math.cos((8 * Math.PI * i) / 200),
);

/** Give an element the pose of each position, run after run. */
function swings(pose: (x: number) => Record<string, number>): Motion {
  const motions = [
    follows(0, RUNS.first.starts, before.map(pose)),
    ...Object.values(RUNS).map((run) =>
      follows(
        run.starts,
        run.lasts,
        run.track.map(([, x]) => pose(x)),
      ),
    ),
    // Back to where it is let go, for the next run.
    moves(at("1d", 1.5), pose(1), 0.5),
    moves(at("2a", 0.8), pose(1), 0.5),
  ];

  return (element) => {
    for (const motion of motions) motion(element);
  };
}

const COILS = `M0 0H60${Array.from(
  { length: 12 },
  (_, i) => `L${80 + i * 40} ${i % 2 ? 34 : -34}`,
).join("")}L540 0H600`;

function Mass() {
  return (
    <Graph width={1920} height={300} class={styles.spring}>
      <path class={styles.wall} d={`M${WALL} 60V250`} />
      <g transform={`translate(${WALL} 155)`}>
        <path
          class={styles.coils}
          d={COILS}
          ref={swings((x) => ({
            scaleX: (REST - WALL - 60 + x * REACH) / 600,
          }))}
        />
      </g>
      <rect
        class={styles.mass}
        x={REST - 60}
        y="95"
        width="120"
        height="120"
        rx="22"
        ref={swings((x) => ({ x: x * REACH }))}
      />
    </Graph>
  );
}

function Program() {
  const typed = at("1a", -0.2);
  const changed = at("1d", 0.7);
  const replaced = at("2a", 0.5);

  return (
    <Code
      title="spring.py"
      class={styles.code}
      ref={moves(at("1a", 7.1), { x: -470 }, 0.7)}
    >
      <Source at={typed} pace={0.03}>
        {"dt = "}
      </Source>
      <Stack>
        <Source ref={[appears(typed + 0.2), vanishes(changed)]}>0.1</Source>
        <span ref={[appears(changed), vanishes(replaced)]}>
          <Source ref={glows(changed)}>0.05</Source>
        </span>
        <Source ref={appears(replaced)}>0.1</Source>
      </Stack>
      <Source at={typed + 0.3} pace={0.03}>
        {"\n\nfor step in range(steps):\n    "}
      </Source>
      <Stack>
        <span ref={vanishes(replaced)}>
          <Source at={typed + 1.5} pace={0.03}>
            {"x, v = "}
          </Source>
          <span ref={glows(at("1a", 4.1))}>
            <Source at={typed + 1.75} pace={0.03} ref={glows(at("1a", 4.2))}>
              x + dt * v
            </Source>
          </span>
          <Source at={typed + 2.1}>{", "}</Source>
          <Source at={typed + 2.2} pace={0.03} ref={glows(at("1a", 5.6))}>
            v - dt * x
          </Source>
        </span>
        <Source at={replaced} pace={0.012}>
          {"v = v - dt / 2 * x\nx = x + dt * v\nv = v - dt / 2 * x"}
        </Source>
      </Stack>
    </Code>
  );
}

const PLOT = { left: 60, top: 40, width: 760, height: 290 };

/** One run's curve, drawn in step with the mass. */
function Trace(props: { run: Run; leaves?: number }) {
  const points = () => {
    const { track } = props.run;
    const place = plane({
      ...PLOT,
      x: [0, track[track.length - 1][0]],
      y: [-2.9, 2.9],
    });
    return track.map(place);
  };
  const motions = () => {
    const { starts, lasts } = props.run;
    return [
      appears(starts),
      moves(0, { strokeDashoffset: 1000 }, 0),
      traces(points(), starts, lasts),
      ...(props.leaves ? [fadesOut(props.leaves)] : []),
    ];
  };

  return <Curve path={curvePath(points())} ref={motions()} />;
}

function Position() {
  const middle = PLOT.top + PLOT.height / 2;

  return (
    <Card
      title="Position of the mass"
      class={styles.plot}
      ref={rises(at("1a", 7.4), 30)}
    >
      <Graph width={880} height={350}>
        <Axis
          from={[PLOT.left, middle]}
          to={[PLOT.left + PLOT.width, middle]}
        />
        <Trace run={RUNS.first} leaves={at("1d", 1.5)} />
        <Trace run={RUNS.smaller} leaves={at("2a", 0.8)} />
        <Trace run={RUNS.leapfrog} />
      </Graph>
      <Note
        tone="bad"
        class={styles.verdict}
        ref={[rises(at("1c", -0.2)), fadesOut(at("1d", 1.5), 0.2)]}
      >
        7 times the energy
      </Note>
      <Note
        tone="bad"
        class={styles.verdict}
        ref={[rises(at("1d", 7.9)), fadesOut(at("2a", 0.8), 0.2)]}
      >
        7 times again, just later
      </Note>
      <Note tone="good" class={styles.verdict} ref={rises(at("2a", 3.2))}>
        The energy stays the same
      </Note>
    </Card>
  );
}

/** "You're simulating a mass on a spring, and you write the obvious loop." */
export function Spring() {
  return (
    <>
      <Mass />
      <Program />
      <Position />
    </>
  );
}
