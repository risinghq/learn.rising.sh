import { For } from "solid-js";
import { Graph, Track } from "../kit/Graph.tsx";
import { appears, fadesOut, rises, stroke } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import styles from "./Matrix.module.css";
import { at } from "./storyboard.ts";

const SIZE = 720;
const EDGE = 40;
const APART = 46;

/** The only places that are not zero: the diagonal and the ones on each side of it. */
const DIAGONALS = [0, APART, -APART].map((shift) => {
  const right = Math.max(shift, 0);
  const down = Math.max(-shift, 0);
  return `M${EDGE + right} ${EDGE + down}L${SIZE - EDGE - down} ${SIZE - EDGE - right}`;
});

/** "an equation so big that the full matrix wouldn't fit in your computer" */
export function Matrix() {
  return (
    <div ref={[rises(at("6b", 0.05), 30), fadesOut(at("6c", -0.1), 0.25)]}>
      <Graph width={SIZE} height={SIZE} class={styles.matrix}>
        <rect class={styles.zeros} width={SIZE} height={SIZE} rx="24" />
        <For each={DIAGONALS}>
          {(path, index) => {
            const start = at("6b", 0.3 + index() * 0.25);
            return (
              <Track
                path={path}
                tone={index() ? "violet" : "main"}
                ref={[appears(start), stroke(start, 0.9).draws]}
              />
            );
          }}
        </For>
      </Graph>
      <Note class={styles.rows} ref={rises(at("6b", 1.6))}>
        200,000 rows and columns
      </Note>
      <Note tone="bad" class={styles.full} ref={rises(at("6b", 2.6))}>
        The full matrix: 320 GB
      </Note>
      <Note tone="good" class={styles.three} ref={rises(at("6b", 4.4))}>
        Three diagonals: 5 MB
      </Note>
    </div>
  );
}
