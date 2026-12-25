import type { JSX } from "@solidjs/web";
import { rises } from "./motion.ts";
import { Command, Output, Terminal } from "./Terminal.tsx";
import styles from "./TestRun.module.css";

const TEST = "rising test";
const PACE = 0.03;

/** `rising test` passes. `children` are commands that come before it. */
export function TestRun(props: {
  /** The exercise. */
  title: string;
  /** When the window arrives. */
  starts: number;
  /** When the test is typed. */
  tests?: number;
  checks: string[];
  children?: JSX.Element;
}) {
  const typed = () => props.tests ?? props.starts + 0.4;
  const printed = () => typed() + TEST.length * PACE + 0.2;

  return (
    <Terminal
      title={props.title}
      class={styles.terminal}
      ref={rises(props.starts, 30)}
    >
      {props.children}
      <Command at={typed()} pace={PACE}>
        {TEST}
      </Command>
      <Output at={printed()} step={0.08} lines={props.checks} ticked />
      <Output
        at={printed() + props.checks.length * 0.08 + 0.2}
        lines={["Solved."]}
        tone="good"
      />
    </Terminal>
  );
}
