import { Caret, Code, Selection, Source } from "../kit/Code.tsx";
import { Card } from "../kit/Card.tsx";
import { Cursor } from "../kit/Cursor.tsx";
import { Graph } from "../kit/Graph.tsx";
import {
  appears,
  colours,
  fadesIn,
  fadesOut,
  follows,
  glows,
  greys,
  type Motion,
  moves,
  removes,
  rises,
  sweeps,
  travels,
} from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Axis, Curve, curvePath, plane, traces } from "../kit/Plot.tsx";
import { RunButton } from "../kit/RunButton.tsx";
import { euler, leapfrog, swing } from "./simulate.ts";
import styles from "./Spring.module.css";
import { at } from "./storyboard.ts";

const WALL = 330;
const REST = 960;
const REACH = 130;

/** Between the press on Run and the first step, the mass goes back to where it is let go. */
const RESET = 0.3;

const RUNS = {
  first: { track: swing(euler, 0.1, 200), starts: at("1b", 0.2), lasts: 5.9 },
  smaller: {
    track: swing(euler, 0.05, 800),
    starts: at("1d", 4.2),
    lasts: 4.1,
  },
  leapfrog: {
    track: swing(leapfrog, 0.05, 800),
    starts: at("2a", 3.4),
    lasts: 3.5,
  },
};
type Run = (typeof RUNS)[keyof typeof RUNS];

const pressed = {
  first: RUNS.first.starts,
  stop: RUNS.first.starts + RUNS.first.lasts,
  smaller: RUNS.smaller.starts - RESET,
  leapfrog: RUNS.leapfrog.starts - RESET,
};

/** What the pointer visits, and where its tip lands. */
const POINTER = {
  below: { x: 1960, y: 760 },
  run: { x: 1782, y: 404 },
  step: { x: 294, y: 494 },
  besideStep: { x: 350, y: 566 },
  lineStart: { x: 208, y: 664 },
  lineEnd: { x: 822, y: 664 },
};

/** When the pointer drags over the line that has to go. */
const SELECTS = { starts: at("1d", 10.1), lasts: 1 };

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
    moves(pressed.smaller, pose(1), RESET - 0.05),
    moves(pressed.leapfrog, pose(1), RESET - 0.05),
  ];

  return (element) => {
    for (const motion of motions) motion(element);
  };
}

/** A stopped program is grey until the next one runs. */
const stops = [greys(pressed.stop), colours(pressed.smaller)];

const COILS = `M0 0H60${Array.from(
  { length: 12 },
  (_, i) => `L${80 + i * 40} ${i % 2 ? 34 : -34}`,
).join("")}L540 0H600`;

function Mass() {
  return (
    <Graph width={1920} height={300} class={styles.spring} ref={stops}>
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
  const clicked = at("1d", 1);
  const deleted = at("2a", 0.3);

  return (
    <Code
      title="spring.py"
      class={styles.code}
      ref={moves(at("1a", 6.5), { x: -470 }, 0.7)}
    >
      <Source at={typed} pace={0.03}>
        {"dt = "}
      </Source>
      <Source at={typed + 0.15} erased={clicked + 0.25}>
        0.1
      </Source>
      <Source at={clicked + 0.8} pace={0.13} inserts>
        0.05
      </Source>
      <Caret from={clicked} to={clicked + 1.8} />
      <Source at={typed + 0.3} pace={0.03}>
        {"\n\nfor step in range(steps):\n    "}
      </Source>
      <Selection
        ref={[sweeps(SELECTS.starts, SELECTS.lasts), removes(deleted)]}
      >
        <Source at={typed + 1.5} pace={0.03}>
          {"x, v = "}
        </Source>
        <Source at={typed + 1.75} pace={0.03} ref={glows(at("1a", 4.2))}>
          x + dt * v
        </Source>
        <Source at={typed + 2.1}>{", "}</Source>
        <Source at={typed + 2.2} pace={0.03} ref={glows(at("1a", 5.6))}>
          v - dt * x
        </Source>
      </Selection>
      <Source at={deleted + 0.3} pace={0.035} inserts>
        {"v = v - dt / 2 * x\n    x = x + dt * v\n    v = v - dt / 2 * x"}
      </Source>
      <Caret from={deleted} to={deleted + 2.7} />
    </Code>
  );
}

const PLOT = { left: 60, top: 30, width: 760, height: 300 };
/** One scale for every run, so that "later" is further to the right. */
const place = plane({ ...PLOT, x: [0, 43], y: [-2.9, 2.9] });

/** One run's curve, drawn in step with the mass. It stays behind as a faint one. */
function Trace(props: { run: Run; fades?: number; leaves?: number }) {
  const points = () => props.run.track.map(place);
  const motions = () => {
    const { starts, lasts } = props.run;
    return [
      appears(starts),
      moves(0, { strokeDashoffset: 1000 }, 0),
      traces(points(), starts, lasts),
      ...(props.fades ? [moves(props.fades, { opacity: 0.25 }, 0.2)] : []),
      ...(props.leaves ? [fadesOut(props.leaves)] : []),
    ];
  };

  return <Curve path={curvePath(points())} ref={motions()} />;
}

function Level(props: { x: number; starts?: number }) {
  return (
    <Axis
      from={place([0, props.x])}
      to={place([43, props.x])}
      ref={fadesIn(props.starts ?? 0, 0.4)}
    />
  );
}

function Position() {
  return (
    <Card
      title="Position of the mass"
      aside={
        <RunButton
          runs={[
            { starts: pressed.first, ends: pressed.stop, stopped: true },
            {
              starts: pressed.smaller,
              ends: RUNS.smaller.starts + RUNS.smaller.lasts,
            },
            {
              starts: pressed.leapfrog,
              ends: RUNS.leapfrog.starts + RUNS.leapfrog.lasts,
            },
          ]}
        />
      }
      class={styles.plot}
      ref={rises(at("1a", 6.8), 30)}
    >
      <Graph width={880} height={350} ref={stops}>
        <Level x={0} />
        <Level x={1} starts={at("1c", 3.1)} />
        <Level x={-1} starts={at("1c", 3.1)} />
        <Trace
          run={RUNS.first}
          fades={pressed.smaller}
          leaves={pressed.leapfrog}
        />
        <Trace run={RUNS.smaller} fades={pressed.leapfrog} />
        <Trace run={RUNS.leapfrog} />
      </Graph>
      <Note
        class={styles.verdict}
        ref={[rises(at("1c", 0.8)), fadesOut(at("1c", 2.1), 0.15)]}
      >
        Energy: 0.5 at the start, now 3.7
      </Note>
      <Note
        tone="bad"
        class={styles.verdict}
        ref={[rises(at("1c", 2.3)), fadesOut(pressed.smaller, 0.2)]}
      >
        7 times the energy
      </Note>
      <Note
        tone="bad"
        class={styles.verdict}
        ref={[rises(at("1d", 8)), fadesOut(pressed.leapfrog, 0.2)]}
      >
        7 times again, just later
      </Note>
      <Note tone="good" class={styles.verdict} ref={rises(at("2a", 5))}>
        The energy stays the same
      </Note>
    </Card>
  );
}

/** Runs the program, stops it, changes a number, then replaces a line. */
function Hand() {
  const edits = at("1d", 1);

  return (
    <Cursor
      ref={[
        travels(0, POINTER.below, 0),
        travels(pressed.first - 1, POINTER.run, 0.85),
        travels(edits - 1.2, POINTER.step, 1.1),
        travels(edits + 0.1, POINTER.besideStep, 0.3),
        travels(pressed.smaller - 1.3, POINTER.run, 1.1),
        travels(SELECTS.starts - 1.2, POINTER.lineStart, 1.1),
        moves(SELECTS.starts, POINTER.lineEnd, SELECTS.lasts),
        travels(pressed.leapfrog - 1, POINTER.run, 0.85),
        travels(RUNS.leapfrog.starts + 0.4, POINTER.below, 0.9),
      ]}
    />
  );
}

/** "You're simulating a mass on a spring, and you write the obvious loop." */
export function Spring() {
  return (
    <>
      <Mass />
      <Program />
      <Position />
      <Hand />
    </>
  );
}
