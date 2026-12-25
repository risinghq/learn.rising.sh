import { Code, Source } from "../kit/Code.tsx";
import { rises } from "../kit/motion.ts";
import { Output, Terminal } from "../kit/Terminal.tsx";
import styles from "./Reasons.module.css";
import { at } from "./storyboard.ts";

const LOAD = `
All 200,000 reads a second land on
the one cache node with that link.

`;
const FIX = `
Keep a copy of the busiest links
inside each server, renewed every second.`;

/** "you write down your reasons, and then you check them against what a good answer should cover" */
export function Reasons() {
  return (
    <>
      <Code
        title="design.md"
        class={styles.design}
        ref={rises(at("4b", 0.05), 30)}
      >
        <Source>{"# Celebrity link\n\n## Where the load lands\n"}</Source>
        <Source at={at("4b", 0.35)} pace={0.011}>
          {LOAD}
        </Source>
        <Source>{"## Fix\n"}</Source>
        <Source at={at("4b", 1.25)} pace={0.011}>
          {FIX}
        </Source>
      </Code>
      <Terminal
        title="What a good answer covers"
        class={styles.reference}
        ref={rises(at("4c", 0.05), 30)}
      >
        <Output
          at={at("4c", 0.5)}
          step={0.25}
          ticked
          lines={[
            "where the load lands",
            "what happens on a miss",
            "a fix that spreads the reads",
            "how old a link can be",
          ]}
        />
      </Terminal>
    </>
  );
}
