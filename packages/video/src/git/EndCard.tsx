import cover from "../../../../courses/git/art/cover.webp";
import { rises, settles } from "../kit/motion.ts";
import styles from "./EndCard.module.css";
import { at } from "./storyboard.ts";

/** "It takes about six hours, it's free, and you can do it one lesson at a time." */
export function EndCard() {
  return (
    <div class={styles.hero}>
      <div class={styles.title}>Git</div>
      <div class={styles.length} ref={rises(at("7", 0.6))}>
        About 6 hours. Free.
      </div>
      <div class={styles.pace} ref={rises(at("7", 1.8))}>
        One lesson at a time.
      </div>
      <div class={styles.address}>learn.rising.sh/git</div>
      <img class={styles.cover} src={cover} alt="" ref={settles(at("7"))} />
    </div>
  );
}
