import { For } from "solid-js";
import { Card } from "../kit/Card.tsx";
import { Graph } from "../kit/Graph.tsx";
import {
  appears,
  fadesOut,
  pops,
  rises,
  slides,
  stroke,
} from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Gate, Joined, Qubit } from "./Circuit.tsx";
import styles from "./Rewritten.module.css";
import { at } from "./storyboard.ts";

const QUBITS = [58, 148, 238];

/** "the circuit that works on your laptop" */
function Laptop() {
  const [q0, q1, q2] = QUBITS;

  return (
    <Card
      title="On your laptop"
      aside="3 gates"
      class={styles.laptop}
      ref={[appears(0), slides(at("3b", -0.1), { x: 460, y: 200 })]}
    >
      <Graph width={860} height={308} class={styles.drawing}>
        <For each={QUBITS}>
          {(y, index) => (
            <Qubit from={150} to={800} y={y}>
              {`q${index()}`}
            </Qubit>
          )}
        </For>
        <Gate x={260} y={q0} ref={pops(at("3a", 0.6))}>
          H
        </Gate>
        <Joined kind="cx" x={460} from={q0} to={q1} ref={pops(at("3a", 1.3))} />
        <Joined kind="cx" x={660} from={q0} to={q2} ref={pops(at("3a", 2))} />
      </Graph>
    </Card>
  );
}

const CONNECTED = [180, 430, 680];

/** "you try to send it to a real chip". "The chip only knows a few operations, and only some of its qubits are connected" */
function Chip() {
  return (
    <Card
      title="On the chip"
      class={styles.chip}
      ref={rises(at("3b", 0.45), 30)}
    >
      <Graph width={860} height={308} class={styles.drawing}>
        <For each={["CZ", "RZ", "SX", "X"]}>
          {(name, index) => (
            <Gate
              x={190 + index() * 160}
              y={80}
              ref={pops(at("3c", 0.5 + index() * 0.2))}
            >
              {name}
            </Gate>
          )}
        </For>
        <g ref={rises(at("3b", 0.9))}>
          <path
            class={styles.link}
            pathLength="1000"
            ref={[appears(at("3c", 2.3)), stroke(at("3c", 2.3), 0.7).draws]}
            d={`M${CONNECTED[0]} 220H${CONNECTED[CONNECTED.length - 1]}`}
          />
          <For each={CONNECTED}>
            {(x, index) => (
              <>
                <circle class={styles.connected} cx={x} cy={220} r="42" />
                <text class={styles.name} x={x} y="232">
                  {`q${index()}`}
                </text>
              </>
            )}
          </For>
        </g>
      </Graph>
    </Card>
  );
}

/** What Qiskit makes of the three gates for that chip, one column at a time. */
const SINGLES = [
  {
    qubit: 0,
    gates: { 0: "RZ", 1: "SX", 2: "RZ", 4: "SX", 8: "SX", 10: "SX" },
  },
  {
    qubit: 1,
    gates: {
      0: "RZ",
      1: "SX",
      2: "RZ",
      4: "RZ",
      5: "SX",
      6: "RZ",
      8: "SX",
      10: "SX",
    },
  },
  {
    qubit: 2,
    gates: { 0: "RZ", 1: "SX", 2: "RZ", 13: "RZ", 14: "SX", 15: "RZ" },
  },
].flatMap(({ qubit, gates }) =>
  Object.entries(gates).map(([column, name]) => ({
    column: Number(column),
    y: QUBITS[qubit],
    name,
  })),
);
const PAIRS = [3, 7, 9, 11, 12].map((column) => ({
  column,
  upper: column === 12 ? 1 : 0,
}));

const across = (column: number) => 200 + column * 100;
const arrives = (column: number) => pops(at("3d", 0.35 + column * 0.06));

/** "so your circuit has to be rewritten to fit" */
function Fitted() {
  return (
    <Card
      title="Rewritten for the chip"
      aside="25 gates"
      class={styles.rewritten}
      ref={rises(at("3d", 0.05), 30)}
    >
      <Graph width={1780} height={330} class={styles.drawing}>
        <For each={QUBITS}>
          {(y, index) => (
            <Qubit from={130} to={1740} y={y}>
              {`q${index()}`}
            </Qubit>
          )}
        </For>
        <For each={PAIRS}>
          {({ column, upper }) => (
            <Joined
              kind="cz"
              x={across(column)}
              from={QUBITS[upper]}
              to={QUBITS[upper + 1]}
              ref={arrives(column)}
            />
          )}
        </For>
        <For each={SINGLES}>
          {({ column, y, name }) => (
            <Gate x={across(column)} y={y} size={76} ref={arrives(column)}>
              {name}
            </Gate>
          )}
        </For>
      </Graph>
    </Card>
  );
}

export function Rewritten() {
  return (
    <>
      <Laptop />
      <Chip />
      <Note
        tone="bad"
        class={styles.refused}
        ref={[rises(at("3b", 2.7)), fadesOut(at("3d", -0.2), 0.2)]}
      >
        It can't run as it is
      </Note>
      <Fitted />
    </>
  );
}
