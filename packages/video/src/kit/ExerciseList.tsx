import { For } from "solid-js";
import styles from "./ExerciseList.module.css";
import { Heading } from "./Heading.tsx";
import { FailedIcon } from "./Icons.tsx";
import { fadesOut, moves, rises } from "./motion.ts";

/** Four exercises that nobody has solved yet. */
export function ExerciseList(props: {
  heading: string;
  names: string[];
  /** When the first one arrives. The others follow, `step` seconds apart. */
  starts: number;
  step?: number;
  leaves: number;
}) {
  return (
    <>
      <Heading class={styles.heading} ref={fadesOut(props.leaves)}>
        {props.heading}
      </Heading>
      <div
        class={styles.list}
        ref={moves(props.leaves, { x: -90, autoAlpha: 0 }, 0.35)}
      >
        <For each={props.names}>
          {(name, index) => (
            <div
              class={styles.exercise}
              ref={rises(props.starts + index() * (props.step ?? 0.35))}
            >
              <span class={styles.icon}>
                <FailedIcon />
              </span>
              {name}
            </div>
          )}
        </For>
      </div>
    </>
  );
}
