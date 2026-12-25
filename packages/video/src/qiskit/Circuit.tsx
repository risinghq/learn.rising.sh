/** The parts of a circuit drawing. All of it lies in a `Graph`. */
import { Show } from "solid-js";
import type { Motions } from "../kit/motion.ts";
import styles from "./Circuit.module.css";

/** The line of one qubit, with its name in front. */
export function Qubit(props: {
  from: number;
  to: number;
  y: number;
  children: string;
}) {
  return (
    <>
      <path class={styles.wire} d={`M${props.from} ${props.y}H${props.to}`} />
      <text class={styles.qubit} x="44" y={props.y + 13}>
        {props.children}
      </text>
    </>
  );
}

export function Gate(props: {
  x: number;
  y: number;
  size?: number;
  ref?: Motions;
  children: string;
}) {
  const size = () => props.size ?? 84;

  return (
    <g ref={props.ref}>
      <rect
        class={styles.gate}
        x={props.x - size() / 2}
        y={props.y - size() / 2}
        width={size()}
        height={size()}
        rx="16"
      />
      <text class={styles.name} x={props.x} y={props.y + 12}>
        {props.children}
      </text>
    </g>
  );
}

/** A gate on two qubits: "cx" flips the second one, "cz" is the same from both sides. */
export function Joined(props: {
  kind: "cx" | "cz";
  x: number;
  from: number;
  to: number;
  ref?: Motions;
}) {
  return (
    <g ref={props.ref}>
      <path class={styles.link} d={`M${props.x} ${props.from}V${props.to}`} />
      <circle class={styles.control} cx={props.x} cy={props.from} r="14" />
      <Show
        when={props.kind === "cx"}
        fallback={
          <circle class={styles.control} cx={props.x} cy={props.to} r="14" />
        }
      >
        <circle class={styles.target} cx={props.x} cy={props.to} r="30" />
        <path
          class={styles.link}
          d={`M${props.x - 30} ${props.to}h60M${props.x} ${props.to - 30}v60`}
        />
      </Show>
    </g>
  );
}
