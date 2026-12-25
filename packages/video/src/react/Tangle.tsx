import { For } from "solid-js";
import { Box, Request, Wire, wire } from "../kit/Diagram.tsx";
import { Graph } from "../kit/Graph.tsx";
import { Heading } from "../kit/Heading.tsx";
import { fadesOut, pops, rises } from "../kit/motion.ts";
import type { Point } from "../kit/Plot.tsx";
import { at } from "./storyboard.ts";
import styles from "./Tangle.module.css";

const WIDTH = 340;
const ROWS = [260, 420, 580, 740];
const MIDDLE = 500;

const EVENTS = ["Budget changed", "Ad paused", "New click", "Date picked"];
const PARTS = ["Total spent", "Chart", "Status", "Table"];

const events = { x: 240, exit: 240 + WIDTH / 2 };
const parts = { x: 1680, entry: 1680 - WIDTH / 2 };
const component = { x: 780, width: 360 };
const react = { x: 1210, width: 220 };

/** Every event changes every part of the page. */
const tangle = ROWS.flatMap((from) =>
  ROWS.map((to) => wire([events.exit, from], [parts.entry, to])),
);

/** One event after another, and the only part of the page that each one changes. */
const changes = [
  { from: 0, to: 0 },
  { from: 2, to: 1 },
  { from: 1, to: 2 },
  { from: 3, to: 3 },
  { from: 2, to: 0 },
];

const entry = (box: { x: number; width: number }): Point => [
  box.x - box.width / 2,
  MIDDLE,
];
const exit = (box: { x: number; width: number }): Point => [
  box.x + box.width / 2,
  MIDDLE,
];

/** Before React: "the tools for their ads" */
function Direct() {
  return (
    <For each={tangle}>
      {(points, index) => (
        <Wire
          points={points}
          starts={at("4a", 1.6 + index() * 0.12)}
          lasts={0.4}
          then={[fadesOut(at("4b", 0.1), 0.4)]}
        />
      )}
    </For>
  );
}

/** "you describe how the page should look, and React works out what to change" */
function Described() {
  return (
    <>
      <For each={changes}>
        {({ from, to }, index) => (
          <Request
            points={[
              ...wire([events.exit, ROWS[from]], entry(component)),
              ...wire(exit(component), entry(react)),
              ...wire(exit(react), [parts.entry, ROWS[to]]),
            ]}
            starts={at("4b", 4.7 + index() * 0.75)}
            lasts={1.5}
          />
        )}
      </For>
      <For each={ROWS}>
        {(row, index) => (
          <Wire
            points={wire([events.exit, row], entry(component))}
            starts={at("4b", 1 + index() * 0.12)}
            lasts={0.5}
          />
        )}
      </For>
      <Wire
        points={wire(exit(component), entry(react))}
        tone="main"
        starts={at("4b", 2.7)}
        lasts={0.3}
      />
      <For each={ROWS}>
        {(row, index) => (
          <Wire
            points={wire(exit(react), [parts.entry, row])}
            tone="main"
            starts={at("4b", 3.3 + index() * 0.12)}
            lasts={0.5}
          />
        )}
      </For>
      <Box
        x={component.x}
        y={MIDDLE}
        width={component.width}
        ref={pops(at("4b", 0.7))}
      >
        Your component
      </Box>
      <Box x={react.x} y={MIDDLE} width={react.width} ref={pops(at("4b", 2.9))}>
        React
      </Box>
    </>
  );
}

export function Tangle() {
  return (
    <>
      <Heading class={styles.heading} ref={rises(at("4a", 0.1))}>
        The ads tools at Facebook
      </Heading>
      <Graph width={1920} height={900} class={styles.graph}>
        <Direct />
        <Described />
        <For each={EVENTS}>
          {(name, index) => (
            <Box
              x={events.x}
              y={ROWS[index()]}
              width={WIDTH}
              ref={pops(at("4a", 0.3 + index() * 0.12))}
            >
              {name}
            </Box>
          )}
        </For>
        <For each={PARTS}>
          {(name, index) => (
            <Box
              x={parts.x}
              y={ROWS[index()]}
              width={WIDTH}
              ref={pops(at("4a", 0.8 + index() * 0.12))}
            >
              {name}
            </Box>
          )}
        </For>
      </Graph>
    </>
  );
}
