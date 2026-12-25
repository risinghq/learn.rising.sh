import { For } from "solid-js";
import { Box, Request, Wire, wire } from "../kit/Diagram.tsx";
import { Graph } from "../kit/Graph.tsx";
import { appears, lights, moves, pops, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import type { Point } from "../kit/Plot.tsx";
import styles from "./HotLink.module.css";
import { at } from "./storyboard.ts";

const WIDTH = 260;
const MIDDLE = 450;

const people = Array.from({ length: 36 }, (_, index) => ({
  x: 70 + (index % 3) * 60,
  y: 175 + Math.floor(index / 3) * 50,
}));

const servers = { x: 640, rows: [270, MIDDLE, 630] };
const caches = {
  x: 1130,
  rows: [MIDDLE - 160, MIDDLE, MIDDLE + 160],
  added: [MIDDLE - 320, MIDDLE + 320],
};
const database = { x: 1650, y: MIDDLE };

const HALF = WIDTH / 2;
const between = (from: Point, to: Point) =>
  wire([from[0] + HALF, from[1]], [to[0] - HALF, to[1]]);

const toCaches = (rows: number[]) =>
  servers.rows.flatMap((from) =>
    rows.map((to) => between([servers.x, from], [caches.x, to])),
  );
const toDatabase = (rows: number[]) =>
  rows.map((from) =>
    between([caches.x, from], [database.x, database.y] as const),
  );

/** One request, from a person through a server to a cache node. */
function route(turn: number, cache: number): Point[] {
  const person = people[(turn * 13 + 5) % people.length];
  const server = servers.rows[turn % servers.rows.length];

  return [
    ...wire([person.x, person.y], [servers.x - HALF, server]),
    ...between([servers.x, server], [caches.x, cache]),
  ];
}

const calm = Array.from({ length: 22 }, (_, turn) => {
  const cache = caches.rows[(turn * 2 + 1) % caches.rows.length];
  const misses = turn % 5 === 2;
  return {
    starts: at("1a", 2.9 + turn * 0.22),
    lasts: misses ? 1.9 : 1.3,
    points: misses
      ? [...route(turn, cache), ...toDatabase([cache])[0]]
      : route(turn, cache),
  };
});

/** Everybody asks for the same link, so every request goes to one node. */
const crowd = Array.from({ length: 260 }, (_, turn) => ({
  starts: at("1b", 1.6 + turn * 0.054),
  lasts: 1.1,
  points: route(turn, MIDDLE),
}));

function Wires(props: { paths: Point[][]; starts: number; dims: boolean }) {
  return (
    <For each={props.paths}>
      {(points, index) => (
        <Wire
          points={points}
          starts={props.starts + index() * 0.05}
          lasts={0.5}
          then={props.dims ? [moves(at("1d", 0.3), { autoAlpha: 0.25 })] : []}
        />
      )}
    </For>
  );
}

/** "So you add more cache servers, which is the normal thing to do, and nothing gets better." */
export function HotLink() {
  const { rows, added } = caches;
  const idle = moves(at("1d", 0.3), { autoAlpha: 0.3 });

  return (
    <>
      <Graph width={1920} height={900} class={styles.graph}>
        <For each={people}>
          {({ x, y }, index) => (
            <circle
              class={styles.person}
              cx={x}
              cy={y}
              r="15"
              ref={appears(
                index() % 7 === 0 ? 0.2 : at("1b", 0.3 + index() * 0.05),
              )}
            />
          )}
        </For>
        <Wires
          paths={toCaches([rows[0], rows[2]])}
          starts={at("1a", 1.3)}
          dims
        />
        <Wires paths={toCaches([MIDDLE])} starts={at("1a", 1.4)} dims={false} />
        <Wires paths={toDatabase(rows)} starts={at("1a", 1.9)} dims />
        <Wires
          paths={[...toCaches(added), ...toDatabase(added)]}
          starts={at("1c", 1)}
          dims
        />
        <For each={[...calm, ...crowd]}>
          {(request) => <Request {...request} />}
        </For>
        <For each={servers.rows}>
          {(y, index) => (
            <Box x={servers.x} y={y} width={WIDTH} ref={pops(index() * 0.12)}>
              Server
            </Box>
          )}
        </For>
        <Box
          x={caches.x}
          y={MIDDLE}
          width={WIDTH}
          ref={[pops(at("1a", 0.7)), lights(at("1b", 3), 1.2)]}
        >
          Cache
        </Box>
        <For each={[rows[0], rows[2]]}>
          {(y) => (
            <Box
              x={caches.x}
              y={y}
              width={WIDTH}
              ref={[pops(at("1a", 0.8)), idle]}
            >
              Cache
            </Box>
          )}
        </For>
        <For each={added}>
          {(y, index) => (
            <Box
              x={caches.x}
              y={y}
              width={WIDTH}
              ref={[pops(at("1c", 0.6 + index() * 0.4)), idle]}
            >
              Cache
            </Box>
          )}
        </For>
        <Box
          x={database.x}
          y={database.y}
          width={WIDTH}
          ref={[pops(at("1a", 1.1)), idle]}
        >
          Database
        </Box>
      </Graph>
      <Note class={styles.crowd} ref={rises(at("1b", 3.2))}>
        200,000 a second
      </Note>
      <Note tone="bad" class={styles.same} ref={rises(at("1d", 0.5))}>
        Only one of them has the link
      </Note>
    </>
  );
}
