import { Card } from "../kit/Card.tsx";
import { fadesIn, lights, rises } from "../kit/motion.ts";
import { Source } from "../kit/Code.tsx";
import styles from "./Greedy.module.css";
import { at } from "./storyboard.ts";

/** "said they did it because they were greedy" */
export function Greedy() {
  return (
    <Card
      title="Why We Created Julia"
      aside="14 February 2012"
      class={styles.post}
      ref={rises(at("4a", 0.1), 30)}
    >
      <p class={styles.authors} ref={fadesIn(at("4a", 0.7))}>
        Jeff Bezanson, Stefan Karpinski, Viral B. Shah, Alan Edelman
      </p>
      <p class={styles.quote} ref={rises(at("4a", 1.9))}>
        In short, because{" "}
        <Source ref={lights(at("4a", 2.9), 0.25)}>we are greedy.</Source>
      </p>
      <p class={styles.quote} ref={rises(at("4b", 0.2))}>
        We want the speed of C with the dynamism of Ruby.
      </p>
      <p class={styles.quote} ref={rises(at("4b", 1.7))}>
        We want something as usable for general programming as Python…
      </p>
    </Card>
  );
}
