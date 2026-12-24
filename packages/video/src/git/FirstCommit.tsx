import { Card } from "../kit/Card.tsx";
import { Heading } from "../kit/Heading.tsx";
import { fadesOut } from "../kit/motion.ts";
import styles from "./FirstCommit.module.css";
import { at } from "./storyboard.ts";

/** "It was made for the people who write Linux." The commit is git/git e83c516. */
export function FirstCommit() {
  return (
    <>
      <Heading class={styles.heading} ref={fadesOut(at("2b"))}>
        Git's first commit, April 2005
      </Heading>
      <Card class={styles.commit} ref={fadesOut(at("2b"))}>
        <div class={styles.message}>
          Initial revision of "git", the information manager from hell
        </div>
        <div class={styles.author}>Linus Torvalds, who also started Linux</div>
      </Card>
    </>
  );
}
