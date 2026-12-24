import { For } from "solid-js";
import { Branch, Commit, Graph, Label, Line } from "../kit/Graph.tsx";
import { draws, fadesIn, moves, rises } from "../kit/motion.ts";
import { at } from "./storyboard.ts";
import styles from "./TwoAuthors.module.css";

const MAIN = 560;
const YOURS = 360;
const THEIRS = 760;

const COMMANDS = [
  { verb: "add", starts: at("3c", 0.75) },
  { verb: "commit", starts: at("3c", 1.2) },
  { verb: "push", starts: at("3c", 1.85) },
];

const yours = (index: number) => fadesIn(at("3a", 1.4 + index * 0.12));
const theirs = (index: number) => fadesIn(at("3b", 0.4 + index * 0.12));

/** "you have a small version of the same problem", then the everyday commands */
export function TwoAuthors() {
  return (
    <>
      <Graph
        width={1920}
        height={1080}
        class={styles.graph}
        ref={moves(at("3c"), { y: -120, scale: 0.8 })}
      >
        <Line from={330} to={1590} y={MAIN} ref={draws(at("3a", 0.3), 0.8)} />
        <Branch
          from={430}
          to={1070}
          y={MAIN}
          lane={YOURS}
          tone="violet"
          ref={draws(at("3a", 1), 0.8)}
        />
        <Branch
          from={760}
          to={1420}
          y={MAIN}
          lane={THEIRS}
          tone="orange"
          ref={draws(at("3b"), 0.9)}
        />

        <Commit x={690} y={YOURS} tone="violet" ref={yours(0)} />
        <Commit x={810} y={YOURS} tone="violet" ref={yours(1)} />
        <Commit x={1070} y={MAIN} ref={yours(2)} />
        <Commit x={1030} y={THEIRS} tone="orange" ref={theirs(0)} />
        <Commit x={1150} y={THEIRS} tone="orange" ref={theirs(1)} />
        <Commit x={1420} y={MAIN} ref={theirs(2)} />

        <Label x={750} y={300} ref={rises(at("3a", 0.7), 0)}>
          You
        </Label>
        <Label x={1090} y={850} ref={rises(at("3b", 0.3), 0)}>
          Your co-author
        </Label>
      </Graph>

      <For each={COMMANDS}>
        {(command) => (
          <div class={styles.command} ref={rises(command.starts)}>
            <span class={styles.git}>git</span> {command.verb}
          </div>
        )}
      </For>
    </>
  );
}
