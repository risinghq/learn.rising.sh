import { For } from "solid-js";
import { Code, Source } from "../kit/Code.tsx";
import { Request, wire } from "../kit/Diagram.tsx";
import { Graph } from "../kit/Graph.tsx";
import { pops, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import type { Point } from "../kit/Plot.tsx";
import styles from "./Open.module.css";
import { at } from "./storyboard.ts";

const CENTRE: Point = [540, 440];
const CORNERS: Point[] = [
  [330, 230],
  [750, 230],
  [750, 650],
  [330, 650],
];

/** Where programs come from: past the edges of the picture. */
const EDGES: Point[] = [
  [1960, 120],
  [-40, 300],
  [1960, 420],
  [1960, 760],
  [-40, 620],
  [1960, 250],
  [1960, 600],
];

const programs = Array.from({ length: 32 }, (_, turn) => ({
  points: wire(EDGES[turn % EDGES.length], CENTRE),
  starts: at("2a", 3 + turn * 0.14),
  lasts: 1.6,
}));

/** "They put a small quantum computer on the internet and let anybody use it" */
export function Open() {
  return (
    <>
      <Graph width={1920} height={900} class={styles.chip}>
        <For each={programs}>{(program) => <Request {...program} />}</For>
        <g ref={rises(at("2a", 0.1), 30)}>
          <For each={CORNERS}>
            {([x, y]) => (
              <path
                class={styles.link}
                d={`M${x} ${y}L${CENTRE[0]} ${CENTRE[1]}`}
              />
            )}
          </For>
          <For each={[CENTRE, ...CORNERS]}>
            {([x, y], index) => (
              <circle
                class={styles.qubit}
                cx={x}
                cy={y}
                r="62"
                ref={pops(at("2a", 0.3 + index() * 0.18))}
              />
            )}
          </For>
        </g>
      </Graph>
      <Note class={styles.name} ref={rises(at("2a", 1.9))}>
        IBM's five qubits, 2016
      </Note>
      <Code
        title="In Python"
        class={styles.code}
        ref={rises(at("2b", 0.1), 30)}
      >
        <Source at={at("2b", 0.4)} pace={0.018}>
          {
            "from qiskit import QuantumCircuit\n\ncircuit = QuantumCircuit(2)\ncircuit.h(0)\ncircuit.cx(0, 1)"
          }
        </Source>
      </Code>
      <Note class={styles.year} ref={rises(at("2b", 0.4))}>
        Qiskit, 2017
      </Note>
    </>
  );
}
