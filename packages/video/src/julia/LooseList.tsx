import { For } from "solid-js";
import { Card } from "../kit/Card.tsx";
import { Code, Source } from "../kit/Code.tsx";
import { appears, lights, moves, rises, vanishes } from "../kit/motion.ts";
import { Stack } from "../kit/Stack.tsx";
import styles from "./LooseList.module.css";
import { at } from "./storyboard.ts";

const NUMBERS = ["1.0", "0.5", "0.3333", "0.25", "0.2"];

const opens = at("5b", 1.3);
const loosened = at("5b", 0.2);
const slower = at("5c", 0.7);

/** The program adds up ten million numbers. Its answer and its times are real. */
function Program() {
  return (
    <Code
      title="total.jl"
      class={styles.code}
      ref={[rises(at("5a", 0.1), 30), moves(opens, { x: -430 }, 0.6)]}
    >
      <Source at={at("5a", 0.2)} pace={0.02}>
        {"xs = "}
      </Source>
      <Source at={at("5a", 0.3)} pace={0.02} erased={loosened}>
        Float64
      </Source>
      <Source at={at("5a", 0.44)} pace={0.02} ref={lights(at("5b", 1.2), 0.2)}>
        {"[]"}
      </Source>
      <Source at={at("5a", 0.5)} pace={0.012}>
        {
          "\nfor i in 1:10_000_000\n    push!(xs, 1 / i)\nend\n@time total(xs)\n\n"
        }
      </Source>
      <Stack>
        <span
          class={styles.fast}
          ref={[appears(at("5a", 1.7)), vanishes(loosened)]}
        >
          0.013657 seconds
        </span>
        <span class={styles.slow} ref={appears(slower)}>
          <Source ref={lights(at("5c", 1.3), 0.2)}>0.518482 seconds</Source>
        </span>
      </Stack>
    </Code>
  );
}

/** Julia has to ask what each number is before it can add it. */
function List() {
  return (
    <Card title="xs" class={styles.list} ref={rises(opens + 0.3, 30)}>
      <For each={NUMBERS}>
        {(number, index) => (
          <div class={styles.item}>
            <span>{number}</span>
            <span
              class={styles.check}
              ref={rises(at("5b", 2.2 + index() * 0.3))}
            >
              what is it?
            </span>
          </div>
        )}
      </For>
    </Card>
  );
}

/** "a list that's allowed to hold anything" */
export function LooseList() {
  return (
    <>
      <Program />
      <List />
    </>
  );
}
