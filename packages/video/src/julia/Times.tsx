import type { JSX } from "@solidjs/web";
import { For } from "solid-js";
import { Card } from "../kit/Card.tsx";
import { type Motions, rises, sweeps } from "../kit/motion.ts";
import styles from "./Times.module.css";
import { at } from "./storyboard.ts";

/** Ten million steps, measured on one computer. The bars share one scale. */
const PYTHON = [
  { name: "plain numbers", time: "1.5 s", bar: styles.plain, starts: 1.1 },
  { name: "with a slope", time: "10.1 s", bar: styles.sloped, starts: 2.1 },
];
const JULIA = [
  {
    name: "compiled for Float64",
    time: "0.19 s",
    bar: styles.float,
    named: 0.4,
    starts: 2.9,
  },
  {
    name: "compiled for Dual",
    time: "0.25 s",
    bar: styles.dual,
    named: 1.6,
    starts: 4.3,
  },
];

function Bar(props: {
  name: string;
  time: string;
  bar: string;
  /** When the name shows, and when the bar grows. */
  named: number;
  starts: number;
  lasts: number;
}) {
  return (
    <div class={styles.row} ref={rises(props.named)}>
      <span class={styles.name}>{props.name}</span>
      <span
        class={[styles.bar, props.bar]}
        ref={sweeps(props.starts, props.lasts)}
      />
      <span ref={rises(props.starts + props.lasts - 0.15)}>{props.time}</span>
    </div>
  );
}

function Group(props: {
  title: string;
  class: string;
  ref?: Motions;
  children: JSX.Element;
}) {
  return (
    <Card title={props.title} class={props.class} ref={props.ref}>
      <div class={styles.rows}>{props.children}</div>
    </Card>
  );
}

/** "Python can do this too, but it gets a lot slower." */
export function Times() {
  return (
    <>
      <Group title="Python, ten million steps" class={styles.python}>
        <For each={PYTHON}>
          {({ name, time, bar, starts }, index) => (
            <Bar
              name={name}
              time={time}
              bar={bar}
              named={at("3a", 0.5 + index() * 0.2)}
              starts={at("3a", starts)}
              lasts={index() ? 1.1 : 0.4}
            />
          )}
        </For>
      </Group>
      <Group
        title="Julia, ten million steps"
        class={styles.julia}
        ref={rises(at("3b"), 30)}
      >
        <For each={JULIA}>
          {({ name, time, bar, named, starts }) => (
            <Bar
              name={name}
              time={time}
              bar={bar}
              named={at("3b", named)}
              starts={at("3b", starts)}
              lasts={0.3}
            />
          )}
        </For>
      </Group>
    </>
  );
}
