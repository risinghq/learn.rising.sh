import { Bubble } from "../kit/Bubble.tsx";
import { Card } from "../kit/Card.tsx";
import { lights, rises } from "../kit/motion.ts";
import { Snippet } from "../kit/Snippet.tsx";
import { Command, Output, Terminal } from "../kit/Terminal.tsx";
import { Pane, shows, Windows } from "../kit/Windows.tsx";
import styles from "./OneWord.module.css";
import { at } from "./storyboard.ts";

/** "it tells you to put one word above your function. You run it, and it's slower." */
export function OneWord() {
  return (
    <Windows ref={shows(at("2b"), 1)}>
      <Pane>
        <Card title="New chat" class={styles.chat}>
          <Bubble class={styles.question} ref={rises(at("2a", 0.3))}>
            Can you make energy() faster?
          </Bubble>
          <div class={styles.answer} ref={rises(at("2a", 2.3))}>
            Yes. Put one word above the function:
            <br />
            <Snippet>@njit</Snippet>
          </div>
        </Card>
      </Pane>
      <Pane>
        <Terminal title="particles" class={styles.terminal}>
          <Command at={at("2b", 0.55)} pace={0.025}>
            python energy.py
          </Command>
          <Output at={at("2b", 1.15)} lines={["plain Python        0.18 s"]} />
          <Output
            at={at("2b", 1.7)}
            lines={["Numba, first call   0.89 s"]}
            tone="bad"
            motions={() => [lights(at("2b", 1.9), 0.2)]}
          />
          <Output
            at={at("2b", 4.1)}
            lines={["Numba, second call  0.0007 s"]}
            tone="good"
          />
        </Terminal>
      </Pane>
    </Windows>
  );
}
