import { For } from "solid-js";
import { Graph, type Tone, Track } from "../kit/Graph.tsx";
import { fadesOut, follows, rises } from "../kit/motion.ts";
import { curvePath, plane } from "../kit/Plot.tsx";
import { figureEight } from "./simulate.ts";
import styles from "./Stars.module.css";
import { at } from "./storyboard.ts";

const place = plane({
  x: [-1.2, 1.2],
  y: [-0.6, 0.6],
  left: 260,
  top: 100,
  width: 1400,
  height: 700,
});
const tracks = figureEight(120).map((track) => track.map(place));
const TONES: Tone[] = ["main", "orange", "mauve"];

/** "three stars that chase each other in a figure eight" */
export function Stars() {
  return (
    <Graph
      width={1920}
      height={900}
      class={styles.sky}
      ref={[rises(at("5b"), 30), fadesOut(at("5c"), 0.25)]}
    >
      <Track path={curvePath(tracks[0])} tone="main" class={styles.path} />
      <For each={tracks}>
        {(track, index) => (
          <circle
            class={[styles.star, styles[TONES[index()]]]}
            r="36"
            ref={follows(
              at("5b"),
              2.9,
              track.map(([x, y]) => ({ x, y })),
            )}
          />
        )}
      </For>
    </Graph>
  );
}
