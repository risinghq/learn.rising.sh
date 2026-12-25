import { For, Show } from "solid-js";
import { Code, Source } from "../kit/Code.tsx";
import { appears, lights, rises, vanishes } from "../kit/motion.ts";
import { Stack } from "../kit/Stack.tsx";
import styles from "./Runs.module.css";
import { at } from "./storyboard.ts";

const LINES = [0.9, 1.8, 2.6];

/** What one run of the component sees. In the first one, the names become numbers. */
function Run(props: {
  title: string;
  score: string;
  class: string;
  starts: number;
  lit: number;
  reads?: boolean;
}) {
  return (
    <Code title={props.title} class={props.class} ref={rises(props.starts, 30)}>
      <Source>const score = </Source>
      <Source ref={lights(props.lit, 0.25)}>{props.score}</Source>
      {";\n\n"}
      <For each={LINES}>
        {(after) => (
          <>
            <Show
              when={props.reads}
              fallback={<Source>setScore(score + 1);</Source>}
            >
              <Stack>
                <Source ref={vanishes(at("3b", after))}>
                  setScore(score + 1);
                </Source>
                <Source ref={appears(at("3b", after))}>
                  {"setScore(0 + 1);  // 1"}
                </Source>
              </Stack>
            </Show>
            {"\n"}
          </>
        )}
      </For>
    </Code>
  );
}

/** "each run only knows the score from when it started" */
export function Runs() {
  return (
    <>
      <Run
        title="First run"
        score="0"
        class={styles.first}
        starts={at("3a", 0.1)}
        lit={at("3a", 5.2)}
        reads
      />
      <Run
        title="Next run"
        score="1"
        class={styles.next}
        starts={at("3a", 2.6)}
        lit={at("3a", 5.9)}
      />
    </>
  );
}
