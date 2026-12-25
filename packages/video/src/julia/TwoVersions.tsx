import { Code, Source } from "../kit/Code.tsx";
import { appears, glows, moves, rises, slides } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import styles from "./TwoVersions.module.css";
import { at } from "./storyboard.ts";

const C = `\
double swing(double x, double v,
             double dt, int n) {
    for (int i = 0; i < n; i++) {
        v -= dt * x;
        x += dt * v;
    }
    return x;
}`;

/** "It works, but the loop is slow, so you rewrite that part in C." */
export function TwoVersions() {
  const splits = at("1c", -0.1);

  return (
    <>
      <Code
        title="simulation.c"
        class={styles.c}
        ref={[appears(splits), slides(splits, { x: -455 })]}
      >
        <Source at={splits + 0.5} pace={0.012}>
          {C}
        </Source>
      </Code>
      <Code
        title="simulation.py"
        class={styles.python}
        ref={moves(splits, { x: -455 }, 0.6)}
      >
        <Source at={0.2} pace={0.035}>
          {"def swing(x, v, dt, n):\n"}
        </Source>
        <Source at={1.05} pace={0.025} ref={glows(at("1b", 1))}>
          {
            "    for step in range(n):\n        v -= dt * x\n        x += dt * v\n"
          }
        </Source>
        <Source at={2.9} pace={0.03}>
          {"    return x"}
        </Source>
      </Code>
      <Note class={styles.readable} ref={rises(at("1d", 1.5))}>
        The one you can read
      </Note>
      <Note class={styles.running} ref={rises(at("1d", 2.7))}>
        The one that runs
      </Note>
    </>
  );
}
