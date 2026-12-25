import { For } from "solid-js";
import { Card } from "../kit/Card.tsx";
import { Code, Source } from "../kit/Code.tsx";
import { Box, Wire, wire } from "../kit/Diagram.tsx";
import { Graph } from "../kit/Graph.tsx";
import { fadesIn, lights, type Motions, pops, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Pane, shows, Windows } from "../kit/Windows.tsx";
import styles from "./BitOrder.module.css";
import { Gate, Qubit } from "./Circuit.tsx";
import { at } from "./storyboard.ts";

const FIRST = 95;
const SECOND = 215;

/** "It has two qubits, and you flip the second one, so you expect to read zero one." */
function Program() {
  const measures = at("1b", 2.7);

  return (
    <>
      <Code title="first.py" class={styles.code} ref={rises(0, 30)}>
        <Source at={0.3} pace={0.045}>
          {"circuit = QuantumCircuit(2)\n"}
        </Source>
        <Source at={at("1b", 1.1)} pace={0.04}>
          {"circuit.x(1)\n"}
        </Source>
        <Source at={at("1b", 2.1)} pace={0.025}>
          circuit.measure_all()
        </Source>
      </Code>
      <Card title="The circuit" class={styles.drawing} ref={rises(0.2, 30)}>
        <Graph width={860} height={308} class={styles.circuit}>
          <g ref={fadesIn(1.5, 0.4)}>
            <Qubit from={300} to={800} y={FIRST}>
              first qubit
            </Qubit>
            <Qubit from={300} to={800} y={SECOND}>
              second qubit
            </Qubit>
          </g>
          <Gate x={440} y={SECOND} ref={pops(at("1b", 1.6))}>
            X
          </Gate>
          <Gate x={680} y={FIRST} ref={pops(measures)}>
            M
          </Gate>
          <Gate x={680} y={SECOND} ref={pops(measures + 0.12)}>
            M
          </Gate>
        </Graph>
      </Card>
      <div class={styles.expected} ref={rises(at("1b", 3.5))}>
        You expect
        <div class={styles.answer}>01</div>
      </div>
      <div class={styles.printed} ref={rises(at("1c", 0.9))}>
        It says
        <div class={styles.answer}>10</div>
      </div>
      <Note class={styles.quiet} ref={rises(at("1c", 3.6))}>
        No errors
      </Note>
    </>
  );
}

function Digits(props: {
  title: string;
  class: string;
  ref?: Motions;
  left: [digit: string, name: string];
  right: [digit: string, name: string];
  lit: number;
}) {
  return (
    <Card title={props.title} class={props.class} ref={props.ref}>
      <div class={[styles.digit, styles.left]}>
        <b>{props.left[0]}</b>
        {props.left[1]}
      </div>
      <div class={[styles.digit, styles.right]} ref={lights(props.lit, 0.25)}>
        <b>{props.right[0]}</b>
        {props.right[1]}
      </div>
    </Card>
  );
}

/** "Qiskit writes the first qubit on the right, the same way the ones go on the right" */
function Order() {
  return (
    <>
      <Digits
        title="What Qiskit says"
        class={styles.qiskit}
        left={["1", "second qubit"]}
        right={["0", "first qubit"]}
        lit={at("1d", 1.5)}
      />
      <Digits
        title="A normal number"
        class={styles.number}
        ref={rises(at("1d", 2.3), 30)}
        left={["4", "tens"]}
        right={["2", "ones"]}
        lit={at("1d", 3.5)}
      />
    </>
  );
}

const CHAIN = [
  { x: 270, name: "You read 01" },
  { x: 730, name: "Next circuit" },
  { x: 1190, name: "The one after" },
  { x: 1650, name: "Your result" },
];
const WIDTH = 330;
const MIDDLE = 450;

const spreads = (step: number) => at("1e", 1.5 + step * 0.8);

/** "you'd carry the wrong answer into everything you build next" */
function Carried() {
  return (
    <Graph width={1920} height={900} class={styles.chain}>
      <For each={CHAIN.slice(1)}>
        {({ x }, index) => (
          <Wire
            points={wire(
              [CHAIN[index()].x + WIDTH / 2, MIDDLE],
              [x - WIDTH / 2, MIDDLE],
            )}
            tone="orange"
            starts={spreads(index()) + 0.35}
            lasts={0.4}
          />
        )}
      </For>
      <For each={CHAIN}>
        {({ x, name }, index) => (
          <Box
            x={x}
            y={MIDDLE}
            width={WIDTH}
            ref={lights(spreads(index()), 0.3)}
          >
            {name}
          </Box>
        )}
      </For>
    </Graph>
  );
}

export function BitOrder() {
  return (
    <Windows ref={[shows(at("1d"), 1), shows(at("1e"), 2)]}>
      <Pane>
        <Program />
      </Pane>
      <Pane>
        <Order />
      </Pane>
      <Pane>
        <Carried />
      </Pane>
    </Windows>
  );
}
