import { Box, Request, Wire, wire } from "../kit/Diagram.tsx";
import { Graph, Label } from "../kit/Graph.tsx";
import { pops, pulses, rises } from "../kit/motion.ts";
import type { Point } from "../kit/Plot.tsx";
import styles from "./SameChat.module.css";
import { DRAFT } from "./moments.ts";
import { at } from "./storyboard.ts";

const BEFORE = 480;
const AFTER = 1440;
const ROWS = { title: 120, chat: 280, box: 520, draft: 660 };
const CHAT = 440;
const BOX = 340;

const down = (x: number): Point[] => [
  [x, ROWS.chat + 52],
  [x, ROWS.box - 52],
];
const across = (y: number, width: number) =>
  wire([BEFORE + width / 2, y], [AFTER - width / 2, y]);

/** One drawing of the page: a chat with a text box in it. */
function Page(props: {
  x: number;
  title: string;
  name: string;
  starts: number;
  chat: number;
  box: number;
  draft: number;
}) {
  return (
    <>
      <Label x={props.x} y={ROWS.title} ref={rises(props.starts)}>
        {props.title}
      </Label>
      <Wire points={down(props.x)} starts={props.box - 0.2} lasts={0.25} />
      <g ref={pulses(at("2c", 0.3))}>
        <Box x={props.x} y={ROWS.chat} width={CHAT} ref={pops(props.chat)}>
          {`Chat: ${props.name}`}
        </Box>
      </g>
      <Box x={props.x} y={ROWS.box} width={BOX} ref={pops(props.box)}>
        Text box
      </Box>
      <text
        class={styles.draft}
        x={props.x}
        y={ROWS.draft}
        ref={rises(props.draft)}
      >
        {DRAFT}
      </text>
    </>
  );
}

/** "for React it's still the same chat, so it keeps what was inside" */
export function SameChat() {
  const carried = at("2c", 3.4);

  return (
    <Graph width={1920} height={900} class={styles.pages}>
      <Page
        x={BEFORE}
        title="Before the click"
        name="Ana"
        starts={at("2a", 0.5)}
        chat={at("2a", 1.8)}
        box={at("2a", 2.6)}
        draft={at("2a", 3)}
      />
      <Page
        x={AFTER}
        title="After the click"
        name="Dr. Ruiz"
        starts={at("2b", 0.1)}
        chat={at("2b", 1.1)}
        box={at("2b", 1.8)}
        draft={carried + 0.9}
      />
      <Wire
        points={across(ROWS.chat, CHAT)}
        tone="orange"
        starts={at("2b", 2.6)}
        lasts={0.5}
      />
      <Label x={960} y={ROWS.chat - 36} ref={rises(at("2b", 2.8))}>
        same place
      </Label>
      <Wire
        points={across(ROWS.box, BOX)}
        tone="orange"
        starts={carried - 0.6}
        lasts={0.5}
      />
      <Request points={across(ROWS.box, BOX)} starts={carried} lasts={0.9} />
    </Graph>
  );
}
