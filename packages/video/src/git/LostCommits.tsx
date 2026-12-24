import { Card } from "../kit/Card.tsx";
import { Commit, Graph, Label, Line, Pointer } from "../kit/Graph.tsx";
import { fadesOut, moves, pops, rises, stroke } from "../kit/motion.ts";
import { Danger, Snippet } from "../kit/Snippet.tsx";
import styles from "./LostCommits.module.css";
import { at } from "./storyboard.ts";

const MAIN = 640;
const RADIUS = 30;

/** One line in two colours. Each commit lands as the pen passes it. */
const kept = stroke(at("5a", 0.1), 0.45, "first");
const lost = stroke(at("5a", 0.55), 0.37, "last");

/** `main` slides back two commits. They fade until the reflog finds them. */
function History() {
  return (
    <Graph width={1920} height={1080} class={styles.graph}>
      <Line from={330} to={960} y={MAIN} ref={kept.draws} />
      <g
        ref={[
          moves(at("5b", 0.1), { opacity: 0.22 }, 0.35),
          moves(at("5c", 0.1), { opacity: 1 }, 0.35),
        ]}
      >
        <Line from={960} to={1480} y={MAIN} tone="orange" ref={lost.draws} />
        <Commit
          x={1220}
          y={MAIN}
          tone="orange"
          radius={RADIUS}
          ref={pops(lost.reaches(0.5))}
        />
        <Commit
          x={1480}
          y={MAIN}
          tone="orange"
          radius={RADIUS}
          ref={pops(lost.reaches(0.95))}
        />
        <Label x={1350} y={740} ref={rises(lost.reaches(0.5), 10)}>
          Your last two commits
        </Label>
      </g>
      <Commit x={440} y={MAIN} radius={RADIUS} ref={pops(kept.reaches(0.17))} />
      <Commit x={960} y={MAIN} radius={RADIUS} ref={pops(kept.reaches(1))} />
      <Pointer
        x={1480}
        y={500}
        ref={[rises(lost.reaches(0.95)), moves(at("5b"), { x: -520 }, 0.45)]}
      >
        main
      </Pointer>
    </Graph>
  );
}

/** "But some of those commands throw work away" */
export function LostCommits() {
  return (
    <>
      <Card class={styles.advice} ref={rises(at("5a", 0.1))}>
        To match the server, run:
        <br />
        <Snippet>
          git reset <Danger>--hard</Danger> origin/main
        </Snippet>
      </Card>

      <History />

      <div
        class={styles.gone}
        ref={[rises(at("5b", 0.5), 0), fadesOut(at("5c"), 0.2)]}
      >
        Not on your branch any more
      </div>
      <Card class={styles.reflog} ref={rises(at("5c", 0.1))}>
        <span class={styles.command}>git reflog</span>
        <span>still lists them</span>
      </Card>
    </>
  );
}
