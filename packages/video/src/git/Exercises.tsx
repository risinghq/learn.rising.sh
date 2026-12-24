import { For } from "solid-js";
import { Heading } from "../kit/Heading.tsx";
import { FailedIcon } from "../kit/Icons.tsx";
import { fadesOut, moves, rises } from "../kit/motion.ts";
import { Command, Output, Terminal } from "../kit/Terminal.tsx";
import styles from "./Exercises.module.css";
import { at } from "./storyboard.ts";

const EXERCISES = [
  "Rescue with the reflog",
  "A commit on a detached HEAD",
  "Rescue a dropped stash",
  "Revert a pushed commit",
];

const PASSED = [
  "main ends at 'Fine calibration' again",
  "calibration.txt is on main",
  "rescue points to the last commit of the experiment",
  "result.txt with 125.1 GeV is safe",
];

function Repair() {
  return (
    <Terminal
      title="reflog-rescue"
      class={styles.terminal}
      ref={rises(at("6b", 0.15), 30)}
    >
      <Command at={at("6b", 0.45)} pace={0.02}>
        git branch rescue 10481c4
      </Command>
      <Command at={at("6b", 1.25)} pace={0.018}>
        {"git reset --keep 'HEAD@{1}'"}
      </Command>
      <Command at={at("6b", 1.95)} pace={0.03}>
        rising test
      </Command>
      <Output at={at("6b", 2.48)} step={0.08} lines={PASSED} ticked />
      <Output at={at("6b", 3)} lines={["Solved."]} tone="good" />
    </Terminal>
  );
}

/** "repositories that are already in trouble, you repair them, and a test tells you" */
export function Exercises() {
  return (
    <>
      <Heading class={styles.heading} ref={fadesOut(at("6b"))}>
        Repositories already in trouble
      </Heading>
      <div
        class={styles.list}
        ref={moves(at("6b"), { x: -90, autoAlpha: 0 }, 0.35)}
      >
        <For each={EXERCISES}>
          {(name, index) => (
            <div
              class={styles.exercise}
              ref={rises(at("6a", 1.8 + index() * 0.35))}
            >
              <span class={styles.icon}>
                <FailedIcon />
              </span>
              {name}
            </div>
          )}
        </For>
      </div>

      <Repair />
    </>
  );
}
