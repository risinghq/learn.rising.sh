import { Graph } from "../kit/Graph.tsx";
import { Heading } from "../kit/Heading.tsx";
import { fadesIn, follows, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Curve, curvePath, type Point, traces } from "../kit/Plot.tsx";
import styles from "./Comet.module.css";
import { orbit } from "./simulate.ts";
import { at } from "./storyboard.ts";

const HALLEY = { size: 800, eccentricity: 0.967 };
const SUN = { x: 1734, y: 530 };

const place = ([x, y]: Point): Point => [SUN.x + x, SUN.y - y];

const ellipse = curvePath(orbit(HALLEY, 0, 1, 1200).map(place));
/** The way in, from the far end to just past the Sun. */
const track = orbit(HALLEY, 0.5, 1.004, 2000).map(place);

const starts = at("3", 0.1);
const LASTS = 4.4;

/** "Astronomers used it by hand, to work out the orbit of Halley's Comet." */
export function Comet() {
  return (
    <>
      <Heading class={styles.heading} ref={rises(at("3", 3.6))}>
        Halley's Comet
      </Heading>
      <Graph width={1920} height={900} class={styles.sky}>
        <path class={styles.orbit} d={ellipse} ref={fadesIn(at("3"))} />
        <circle class={styles.sun} cx={SUN.x} cy={SUN.y} r="16" />
        <Curve path={curvePath(track)} ref={traces(track, starts, LASTS)} />
        <circle
          class={styles.comet}
          r="13"
          ref={follows(
            starts,
            LASTS,
            track.map(([x, y]) => ({ x, y })),
          )}
        />
      </Graph>
      <Note class={styles.date} ref={rises(at("3", 1.5))}>
        Worked out by hand, 1909
      </Note>
    </>
  );
}
