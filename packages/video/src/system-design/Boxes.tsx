import { For } from "solid-js";
import { Bubble } from "../kit/Bubble.tsx";
import { Card } from "../kit/Card.tsx";
import { Box, Wire, wire } from "../kit/Diagram.tsx";
import { Graph } from "../kit/Graph.tsx";
import { moves, pops, rises } from "../kit/motion.ts";
import type { Point } from "../kit/Plot.tsx";
import { Pane, shows, Windows } from "../kit/Windows.tsx";
import styles from "./Boxes.module.css";
import { at } from "./storyboard.ts";

const WIDTH = 296;
const COLUMNS = [200, 550, 900, 1250, 1600];
const ROWS = [340, 520, 700];

const NAMES = [
  ["CDN", "API gateway", "Rate limiter", "Search index", "Service mesh"],
  ["Browser", "Load balancer", "Servers", "Cache", "Database"],
  ["Queue", "Workers", "Event bus", "Warehouse", "Replicas"],
];
/** The row that a link service cannot do without. */
const NEEDED = 1;

const dims = moves(at("3b", 1), { autoAlpha: 0.2 }, 0.6);

const along = ROWS.flatMap((y, row) =>
  COLUMNS.slice(1).map((x, column) => ({
    points: wire([COLUMNS[column] + WIDTH / 2, y], [x - WIDTH / 2, y]),
    needed: row === NEEDED,
  })),
);
const across = COLUMNS.flatMap((x) =>
  ROWS.slice(1).map((y, row) => ({
    points: [
      [x, ROWS[row] + 52],
      [x, y - 52],
    ] satisfies Point[],
    needed: false,
  })),
);

/** "An AI will draw you a diagram with every box in it, and it'll look good." */
function Chat() {
  const answers = at("3a", 3.3);

  return (
    <Card title="New chat" class={styles.chat} ref={rises(at("3a", 0.1), 30)}>
      <Bubble class={styles.question} ref={rises(at("3a", 1.2))}>
        Design a service that makes short links
      </Bubble>
      <Graph width={1800} height={840} class={styles.diagram}>
        <For each={[...along, ...across]}>
          {({ points, needed }, index) => (
            <Wire
              points={points}
              starts={answers + 1.9 + index() * 0.03}
              lasts={0.3}
              then={needed ? [] : [dims]}
            />
          )}
        </For>
        <For each={NAMES}>
          {(names, row) => (
            <For each={names}>
              {(name, column) => (
                <Box
                  x={COLUMNS[column()]}
                  y={ROWS[row()]}
                  width={WIDTH}
                  ref={[
                    pops(answers + (row() * 5 + column()) * 0.12),
                    ...(row() === NEEDED ? [] : [dims]),
                  ]}
                >
                  {name}
                </Box>
              )}
            </For>
          )}
        </For>
      </Graph>
    </Card>
  );
}

/** "you find that out with small sums" */
function Sums() {
  return (
    <Card title="Small sums" class={styles.sums}>
      <p class={[styles.sum, styles.reads]}>
        Requests a second, and what one cache node can take
        <br />
        <b ref={rises(at("3c", 2.2))}>200,000 &gt; 100,000</b>
      </p>
      <p class={[styles.sum, styles.data]}>
        The data
        <br />
        <b ref={rises(at("3c", 4.1))}>6 billion links × 500 bytes = 3 TB</b>
      </p>
      <p class={[styles.sum, styles.stops]}>
        How often four parts work at the same time
        <br />
        <b ref={rises(at("3c", 5.3))}>
          99.99% × 99.95% × 99.9% × 99.95% = 99.79%
        </b>
      </p>
    </Card>
  );
}

export function Boxes() {
  return (
    <Windows ref={shows(at("3c"), 1)}>
      <Pane>
        <Chat />
      </Pane>
      <Pane>
        <Sums />
      </Pane>
    </Windows>
  );
}
