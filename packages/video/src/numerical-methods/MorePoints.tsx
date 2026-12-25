import { For } from "solid-js";
import { Commit, Graph } from "../kit/Graph.tsx";
import {
  fadesIn,
  fadesOut,
  morphs,
  moves,
  pops,
  rises,
  stroke,
} from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Curve } from "../kit/Plot.tsx";
import styles from "./MorePoints.module.css";
import { between, equalPoints, gently, picture } from "./runge.ts";
import { at } from "./storyboard.ts";

/** Close enough to see the first two curves. */
const NEAR = [-0.55, 2.05] as const;
/** Far enough to see the last one. */
const FAR = [-61, 10] as const;

const five = picture(equalPoints(5), NEAR);
const eleven = picture(equalPoints(11), NEAR);
const last = equalPoints(21);
const wild = picture(last, NEAR);
const zoomedOut = gently(30).map((share) => {
  const [low, high] = between([...NEAR], [...FAR], share);
  return picture(last, [low, high]);
});

const zoomsOut = at("1c", 1.5);
const ZOOM = 1.1;
const redraws = at("1b", 1.2);
const goesWild = at("1c", 0.8);

/** When the point at `index` of the last 21 shows, and when it goes. */
function visit(index: number) {
  if (index % 2 === 0) {
    const early = index === 0 || index === 10 || index === 20;
    const start = early ? 0.15 + index * 0.13 : at("1b", 0.45 + index * 0.03);
    return [pops(start)];
  }
  if (index === 5 || index === 15) {
    return [
      pops(0.15 + index * 0.13),
      fadesOut(at("1b", 0.2), 0.25),
      fadesIn(at("1c", 0.2 + index * 0.02)),
    ];
  }
  return [pops(at("1c", 0.2 + index * 0.02))];
}

/** "You measured something at a few points, so you draw a curve through them." */
export function MorePoints() {
  return (
    <>
      <Graph width={1920} height={900} class={styles.plot}>
        <Curve
          tone="mauve"
          path={five.truth}
          ref={[
            fadesIn(at("1c", 3.1), 0.4),
            morphs(
              zoomsOut,
              ZOOM,
              zoomedOut.map(({ truth }) => ({ d: truth })),
            ),
          ]}
        />
        <Curve
          path={five.curve}
          ref={[
            stroke(at("1a", 4.2), 2.2).draws,
            moves(redraws, { attr: { d: eleven.curve } }, 0.9),
            moves(goesWild, { attr: { d: wild.curve } }, 0.6),
            morphs(
              zoomsOut,
              ZOOM,
              zoomedOut.map(({ curve }) => ({ d: curve })),
            ),
          ]}
        />
        <For each={wild.points}>
          {([x, y], index) => (
            <Commit
              x={x}
              y={y}
              radius={19}
              ref={[
                ...visit(index()),
                morphs(
                  zoomsOut,
                  ZOOM,
                  zoomedOut.map(({ points }) => ({ cy: points[index()][1] })),
                ),
              ]}
            />
          )}
        </For>
      </Graph>

      <Note class={styles.count} ref={[rises(0.1), fadesOut(at("1b"), 0.2)]}>
        5 points
      </Note>
      <Note
        class={styles.count}
        ref={[rises(at("1b", 0.3)), fadesOut(at("1c"), 0.2)]}
      >
        11 points
      </Note>
      <Note class={styles.count} ref={rises(at("1c", 0.2))}>
        21 points
      </Note>

      <Note tone="bad" class={styles.error} ref={rises(at("1c", 2.4))}>
        off by 60
      </Note>
      <Note class={styles.truth} ref={rises(at("1c", 3.3))}>
        What you measure never goes above 1
      </Note>
    </>
  );
}
