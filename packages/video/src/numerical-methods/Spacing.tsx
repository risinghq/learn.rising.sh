import { For } from "solid-js";
import { Code, Source } from "../kit/Code.tsx";
import { Commit, Graph } from "../kit/Graph.tsx";
import { fadesOut, glows, morphs, pulses, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Curve } from "../kit/Plot.tsx";
import { Pane, shows, Windows } from "../kit/Windows.tsx";
import {
  between,
  crowdedPoints,
  equalPoints,
  gently,
  picture,
} from "./runge.ts";
import styles from "./Spacing.module.css";
import { at } from "./storyboard.ts";

const equal = equalPoints(21);
const crowded = crowdedPoints(21);
const start = picture(equal);
const steps = gently(80).map((share) =>
  picture(between(equal, crowded, share)),
);

const spreads = at("3c", 0.4);
const SPREAD = 2.8;

const LAGRANGE = `\
def lagrange(xs, ys, x):
    total = 0
    for i, y in enumerate(ys):
        for j, other in enumerate(xs):
            if j != i:
                y = y * (x - other) / (xs[i] - other)
        total = total + y
    return total`.split("\n");

/** The same 21 points, moved towards the ends until the curve calms down. */
function Points() {
  return (
    <>
      <Graph width={1920} height={900} class={styles.plot}>
        <Curve
          tone="mauve"
          path={start.truth}
          ref={morphs(
            spreads,
            SPREAD,
            steps.map(({ truth }) => ({ d: truth })),
          )}
        />
        <Curve
          path={start.curve}
          ref={morphs(
            spreads,
            SPREAD,
            steps.map(({ curve }) => ({ d: curve })),
          )}
        />
        <For each={start.points}>
          {([x, y], index) => (
            <Commit
              x={x}
              y={y}
              radius={19}
              ref={[
                pulses(at("3b", 0.8 + index() * 0.06)),
                morphs(
                  spreads,
                  SPREAD,
                  steps.map(({ points }) => ({
                    cx: points[index()][0],
                    cy: points[index()][1],
                  })),
                ),
              ]}
            />
          )}
        </For>
      </Graph>

      <Note
        class={styles.points}
        ref={[rises(at("3b", 0.7)), fadesOut(at("3c"), 0.2)]}
      >
        21 points, equally spaced
      </Note>
      <Note class={styles.points} ref={rises(at("3c", 0.25))}>
        21 points, more of them near the ends
      </Note>
      <Note tone="bad" class={styles.error} ref={fadesOut(at("3c", 0.4), 0.2)}>
        off by 60
      </Note>
      <Note tone="good" class={styles.fixed} ref={rises(at("3c", 3.9))}>
        off by 0.015
      </Note>
    </>
  );
}

/** "you go looking for the bug in your code, and there isn't one" */
export function Spacing() {
  return (
    <Windows ref={shows(at("3b"), 1)}>
      <Pane>
        <Code title="lagrange.py" class={styles.code}>
          <For each={LAGRANGE}>
            {(line, index) => (
              <div>
                <Source ref={glows(at("3a", 0.4 + index() * 0.22))}>
                  {line}
                </Source>
              </div>
            )}
          </For>
        </Code>
        <Note tone="good" class={styles.verdict} ref={rises(at("3a", 2.5))}>
          No bug in here
        </Note>
      </Pane>
      <Pane>
        <Points />
      </Pane>
    </Windows>
  );
}
