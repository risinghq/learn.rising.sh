import { For } from "solid-js";
import { Card } from "../kit/Card.tsx";
import { Branch, Commit, Graph, Line, type Tone } from "../kit/Graph.tsx";
import { Heading } from "../kit/Heading.tsx";
import { draws, fadesIn, fadesOut, rises } from "../kit/motion.ts";
import styles from "./FirstCommit.module.css";
import { at } from "./storyboard.ts";

const MAIN = 405;

const BRANCHES: { from: number; to: number; lane: number; tone: Tone }[] = [
  { from: 150, to: 620, lane: 120, tone: "violet" },
  { from: 330, to: 860, lane: 690, tone: "mauve" },
  { from: 560, to: 1080, lane: 215, tone: "orange" },
  { from: 760, to: 1290, lane: 600, tone: "violet" },
  { from: 980, to: 1500, lane: 120, tone: "mauve" },
  { from: 1130, to: 1640, lane: 690, tone: "orange" },
];

const drawn = (index: number) => at("2b", 0.7 + index * 0.18);

/** Branches draw one after another, each with two commits in its middle. */
function Branches() {
  return (
    <Graph
      width={1800}
      height={810}
      class={styles.branches}
      ref={rises(at("2b", 0.2), 0)}
    >
      <Line from={40} to={1760} y={MAIN} ref={draws(at("2b", 0.2), 1)} />
      <For each={BRANCHES}>
        {(branch, index) => (
          <Branch
            {...branch}
            y={MAIN}
            bend={170}
            ref={draws(drawn(index()), 0.8)}
          />
        )}
      </For>
      <For each={BRANCHES}>
        {(branch, index) => (
          <For each={[-50, 50]}>
            {(offset, second) => (
              <Commit
                x={(branch.from + branch.to) / 2 + offset}
                y={branch.lane}
                tone={branch.tone}
                radius={19}
                ref={fadesIn(drawn(index()) + 0.4 + second() * 0.08)}
              />
            )}
          </For>
        )}
      </For>
    </Graph>
  );
}

/** "It was made for the people who write Linux." The commit is git/git e83c516. */
export function FirstCommit() {
  return (
    <>
      <Heading class={styles.heading} ref={fadesOut(at("2b"))}>
        Git's first commit, April 2005
      </Heading>
      <Card class={styles.commit} ref={fadesOut(at("2b"))}>
        <div class={styles.message}>
          Initial revision of "git", the information manager from hell
        </div>
        <div class={styles.author}>Linus Torvalds, who also started Linux</div>
      </Card>

      <Branches />
    </>
  );
}
