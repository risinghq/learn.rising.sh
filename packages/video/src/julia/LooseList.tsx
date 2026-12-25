import { For } from "solid-js";
import { Card } from "../kit/Card.tsx";
import { Code, Source } from "../kit/Code.tsx";
import {
  appears,
  fadesOut,
  lights,
  moves,
  rises,
  vanishes,
} from "../kit/motion.ts";
import { Stack } from "../kit/Stack.tsx";
import styles from "./LooseList.module.css";
import { at } from "./storyboard.ts";

const NUMBERS = ["1.0", "0.5", "0.3333", "0.25", "0.2"];

const opens = at("3b", 1.6);
const fixed = at("3c", 0.2);

/** The program adds up ten million numbers. Its answer and its times are real. */
function Program() {
  return (
    <Code
      title="total.jl"
      class={styles.code}
      ref={[rises(at("3a", 0.1), 30), moves(opens, { x: -430 }, 0.6)]}
    >
      <Source at={at("3a", 0.4)}>{"xs = "}</Source>
      <Stack>
        <span ref={vanishes(fixed)}>
          <Source at={at("3a", 0.6)} ref={lights(at("3b", 0.8), 0.2)}>
            {"[]"}
          </Source>
        </span>
        <Source at={fixed} pace={0.02}>
          {"Float64[]"}
        </Source>
      </Stack>
      <Source at={at("3a", 0.7)} pace={0.025}>
        {
          "\nfor i in 1:10_000_000\n    push!(xs, 1 / i)\nend\n@time total(xs)\n\n"
        }
      </Source>
      <Source ref={appears(at("3a", 5.8))}>{"16.695311365857272\n"}</Source>
      <Stack>
        <span
          class={styles.slow}
          ref={[appears(at("3a", 5.8)), vanishes(fixed + 0.5)]}
        >
          <Source ref={lights(at("3a", 7.9), 0.2)}>0.518482 seconds</Source>
        </span>
        <span class={styles.fast} ref={appears(fixed + 0.5)}>
          0.013657 seconds
        </span>
      </Stack>
    </Code>
  );
}

/** "Julia has to check what each number is before it can add it" */
function List() {
  return (
    <Card title="xs" class={styles.list} ref={rises(opens + 0.3, 30)}>
      <For each={NUMBERS}>
        {(number, index) => (
          <div class={styles.item}>
            <span>{number}</span>
            <span
              class={styles.check}
              ref={[
                rises(at("3b", 3.2 + index() * 0.4)),
                fadesOut(fixed + 0.2, 0.2),
              ]}
            >
              what is it?
            </span>
          </div>
        )}
      </For>
    </Card>
  );
}

/** "sometimes it's still slow. The reason is usually small." */
export function LooseList() {
  return (
    <>
      <Program />
      <List />
    </>
  );
}
