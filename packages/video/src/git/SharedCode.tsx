import { For } from "solid-js";
import { FirstCommit } from "./FirstCommit.tsx";
import {
  Branch,
  branchPath,
  Commit,
  Graph,
  Label,
  Line,
  linePath,
  shareAt,
  type Tone,
} from "../kit/Graph.tsx";
import {
  fadesOut,
  type Motion,
  moves,
  pops,
  rises,
  stroke,
} from "../kit/motion.ts";
import { at } from "./storyboard.ts";
import styles from "./SharedCode.module.css";

/** The line that everybody's branches leave and join, in Linux and then in a paper. */
const LINUX = { from: 100, to: 1820, y: 540 };
const PAPER = { from: 330, to: 1590, y: 560 };

const branchOfLinux = (from: number, to: number, lane: number) => ({
  from,
  to,
  lane,
  y: LINUX.y,
  bend: 170,
});

const ONE_OF_MANY = branchOfLinux(210, 680, 255);
const OTHERS: { shape: typeof ONE_OF_MANY; tone: Tone }[] = [
  { shape: branchOfLinux(390, 920, 825), tone: "mauve" },
  { shape: branchOfLinux(620, 1140, 350), tone: "orange" },
  { shape: branchOfLinux(820, 1350, 735), tone: "violet" },
  { shape: branchOfLinux(1040, 1560, 255), tone: "mauve" },
  { shape: branchOfLinux(1190, 1700, 825), tone: "orange" },
];

const YOURS = { from: 430, to: 1070, y: PAPER.y, lane: 360 };
const THEIRS = { from: 760, to: 1420, y: PAPER.y, lane: 760 };

const COMMANDS = [
  { verb: "add", starts: at("3c", 0.75) },
  { verb: "commit", starts: at("3c", 1.2) },
  { verb: "push", starts: at("3c", 1.85) },
];

/** The many branches make room for a paper with two authors. */
const shrinks = (to: gsap.TweenVars): Motion =>
  moves(at("3a", 0.1), { attr: to }, 0.9);

const commitsOf = (shape: typeof ONE_OF_MANY) => {
  const middle = (shape.from + shape.to) / 2;
  return [middle - 50, middle + 50];
};

const growsInTurn = (turn: number) => stroke(at("2b", 0.7 + turn * 0.18), 0.8);

function OtherBranch(props: {
  shape: typeof ONE_OF_MANY;
  tone: Tone;
  turn: number;
}) {
  const line = growsInTurn(props.turn);
  return (
    <g ref={fadesOut(at("3a", props.turn * 0.04), 0.35)}>
      <Branch {...props.shape} tone={props.tone} ref={line.draws} />
      <For each={commitsOf(props.shape)}>
        {(x) => (
          <Commit
            x={x}
            y={props.shape.lane}
            tone={props.tone}
            radius={19}
            ref={pops(line.reaches(shareAt(props.shape, x)))}
          />
        )}
      </For>
    </g>
  );
}

/** One of the many branches stays, and turns out to be yours. */
function YourBranch() {
  const line = growsInTurn(0);
  const places = [690, 810];
  return (
    <>
      <Branch
        {...ONE_OF_MANY}
        tone="violet"
        ref={[line.draws, shrinks({ d: branchPath(YOURS) })]}
      />
      <For each={commitsOf(ONE_OF_MANY)}>
        {(x, index) => (
          <Commit
            x={x}
            y={ONE_OF_MANY.lane}
            tone="violet"
            radius={19}
            ref={[
              pops(line.reaches(shareAt(ONE_OF_MANY, x))),
              shrinks({ cx: places[index()], cy: YOURS.lane, r: 23 }),
            ]}
          />
        )}
      </For>
      <Commit x={YOURS.to} y={PAPER.y} ref={pops(at("3a", 1))} />
      <Label x={750} y={300} ref={rises(at("3a", 0.75), 10)}>
        You
      </Label>
    </>
  );
}

function CoAuthorBranch() {
  const line = stroke(at("3b"), 0.9);
  return (
    <>
      <Branch {...THEIRS} tone="orange" ref={line.draws} />
      <For each={[1030, 1150]}>
        {(x) => (
          <Commit
            x={x}
            y={THEIRS.lane}
            tone="orange"
            ref={pops(line.reaches(shareAt(THEIRS, x)))}
          />
        )}
      </For>
      <Commit x={THEIRS.to} y={PAPER.y} ref={pops(line.reaches(0.97))} />
      <Label x={1090} y={850} ref={rises(at("3b", 0.45), 10)}>
        Your co-author
      </Label>
    </>
  );
}

/** "so they could all work on the same code", then "a small version of the same problem" */
export function SharedCode() {
  return (
    <>
      <FirstCommit />
      <Graph
        width={1920}
        height={1080}
        class={styles.graph}
        ref={[
          rises(at("2b", 0.2), 0),
          moves(at("3c"), { y: -120, scale: 0.8 }),
        ]}
      >
        <Line
          {...LINUX}
          ref={[
            stroke(at("2b", 0.2), 1).draws,
            shrinks({ d: linePath(PAPER) }),
          ]}
        />
        <For each={OTHERS}>
          {(branch, index) => <OtherBranch {...branch} turn={index() + 1} />}
        </For>
        <CoAuthorBranch />
        <YourBranch />
      </Graph>
      <div class={styles.commands}>
        <For each={COMMANDS}>
          {(command) => (
            <div class={styles.command} ref={rises(command.starts)}>
              <span class={styles.git}>git</span> {command.verb}
            </div>
          )}
        </For>
      </div>
    </>
  );
}
