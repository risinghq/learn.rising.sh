import styles from "./EndCard.module.css";
import { rises, settles } from "./motion.ts";

/** The hero of the course page: its cover, how long it takes and where it is. */
export function EndCard(props: {
  title: string;
  hours: number;
  /** The course's folder, which is also its address. */
  course: string;
  cover: string;
  starts: number;
  /** When the voice says how long it takes. */
  length: number;
  /** When the voice says "one lesson at a time". */
  pace: number;
}) {
  const long = () => props.title.length > 8;

  return (
    <div class={[styles.hero, long() && styles.long]}>
      <div class={styles.words}>
        <div class={styles.title}>{props.title}</div>
        <div class={styles.length} ref={rises(props.length)}>
          About {props.hours} hours. Free.
        </div>
        <div class={styles.pace} ref={rises(props.pace)}>
          One lesson at a time.
        </div>
        <div class={styles.address}>learn.rising.sh/{props.course}</div>
      </div>
      <img
        class={styles.cover}
        src={props.cover}
        alt=""
        ref={settles(props.starts)}
      />
    </div>
  );
}
