import { Card } from "../kit/Card.tsx";
import { fadesIn, lights, rises } from "../kit/motion.ts";
import { Source } from "../kit/Code.tsx";
import styles from "./Greedy.module.css";
import { at } from "./storyboard.ts";

/** "they said they made it because they were greedy" */
export function Greedy() {
  return (
    <Card
      title="Why We Created Julia"
      aside="14 February 2012"
      class={styles.post}
      ref={rises(at("2a", 0.1), 30)}
    >
      <p class={styles.authors} ref={fadesIn(at("2a", 1))}>
        Jeff Bezanson, Stefan Karpinski, Viral B. Shah, Alan Edelman
      </p>
      <p class={styles.quote} ref={rises(at("2a", 3.4))}>
        In short, because{" "}
        <Source ref={lights(at("2a", 5), 0.25)}>we are greedy.</Source>
      </p>
      <p class={styles.quote} ref={rises(at("2b", 0.2))}>
        We want the speed of C with the dynamism of Ruby.
      </p>
      <p class={styles.quote} ref={rises(at("2b", 1.7))}>
        We want something as usable for general programming as Python…
      </p>
    </Card>
  );
}
