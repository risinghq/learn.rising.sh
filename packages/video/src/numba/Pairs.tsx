import { For } from "solid-js";
import { Code, Source } from "../kit/Code.tsx";
import { Graph } from "../kit/Graph.tsx";
import { appears, fadesOut, moves, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import styles from "./Pairs.module.css";
import { ENERGY } from "./source.ts";
import { at } from "./storyboard.ts";

const SIZE = 660;
const PARTICLES = 100;
const TILES = 10;

/** A fixed scatter: the same video every time it is built. */
const particles = Array.from({ length: PARTICLES }, (_, index) => ({
  x: 20 + ((index * 0.754_877_666 + 0.3) % 1) * (SIZE - 40),
  y: 20 + ((index * 0.569_840_291 + 0.6) % 1) * (SIZE - 40),
}));

/** The lines from one particle to every later one, as the inner loop visits them. */
const pairsOf = (first: number) =>
  particles
    .slice(first + 1)
    .map(({ x, y }) => `M${particles[first].x} ${particles[first].y}L${x} ${y}`)
    .join("");

const looped = (particle: number) => at("1a", 0.6 + particle * 0.035);

const shrinks = at("1b", 1.4);
const fills = at("1b", 2.7);

/** All the work for a hundred particles. It becomes one tile of the work for a thousand. */
function Web() {
  return (
    <g ref={moves(shrinks, { scale: 1 / TILES, svgOrigin: "0 0" }, 0.8)}>
      <For each={particles}>
        {(_, index) => (
          <path
            class={styles.pairs}
            d={pairsOf(index())}
            ref={appears(looped(index()))}
          />
        )}
      </For>
      <For each={particles}>
        {({ x, y }) => <circle class={styles.particle} cx={x} cy={y} r="7" />}
      </For>
    </g>
  );
}

function Tiles() {
  const side = SIZE / TILES;

  return (
    <For each={Array.from({ length: TILES * TILES }, (_, index) => index)}>
      {(index) => (
        <rect
          class={styles.tile}
          x={(index % TILES) * side + 3}
          y={Math.floor(index / TILES) * side + 3}
          width={side - 6}
          height={side - 6}
          rx="8"
          ref={appears(index === 0 ? shrinks + 0.6 : fills + index * 0.018)}
        />
      )}
    </For>
  );
}

/** "a loop that looks at every pair of particles" */
export function Pairs() {
  return (
    <>
      <Code title="energy.py" class={styles.code} ref={rises(0, 30)}>
        <Source at={0.1} pace={0.012}>
          {ENERGY}
        </Source>
      </Code>
      <Graph width={SIZE} height={SIZE} class={styles.field}>
        <Tiles />
        <Web />
      </Graph>
      <Note
        class={styles.count}
        ref={[rises(at("1a", 3)), fadesOut(shrinks, 0.2)]}
      >
        100 particles: 4,950 pairs
      </Note>
      <Note class={styles.count} ref={rises(fills)}>
        1,000 particles: 499,500 pairs
      </Note>
    </>
  );
}
