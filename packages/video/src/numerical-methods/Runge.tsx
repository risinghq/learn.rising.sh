import { Card } from "../kit/Card.tsx";
import { appears, rises, stroke } from "../kit/motion.ts";
import { Curve } from "../kit/Plot.tsx";
import { Graph } from "../kit/Graph.tsx";
import styles from "./Runge.module.css";
import { equalPoints, picture } from "./runge.ts";
import { at } from "./storyboard.ts";

const { truth } = picture(equalPoints(21), [0, 1], {
  left: 20,
  top: 20,
  width: 720,
  height: 270,
});

/** "A mathematician called Carl Runge wrote about this in nineteen oh one" */
export function Runge() {
  return (
    <>
      <Card class={styles.paper} ref={rises(at("2a", 0.1), 30)}>
        <div class={styles.journal}>
          Zeitschrift für Mathematik und Physik, 1901
        </div>
        <div class={styles.title} lang="de">
          Über empirische Funktionen und die Interpolation zwischen
          äquidistanten Ordinaten
        </div>
        <div class={styles.author}>Carl Runge</div>
      </Card>

      <div class={styles.formula} ref={rises(at("2b", 0.2))}>
        1 / (1 + 25x²)
      </div>
      <Graph width={760} height={310} class={styles.example}>
        <Curve
          path={truth}
          ref={[appears(at("2b", 0.4)), stroke(at("2b", 0.4), 1.4).draws]}
        />
      </Graph>
    </>
  );
}
