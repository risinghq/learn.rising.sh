import { lights, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Command, Output, Terminal } from "../kit/Terminal.tsx";
import styles from "./NoError.module.css";
import { at } from "./storyboard.ts";

/** "Both versions run, and neither one gives you an error." */
export function NoError() {
  return (
    <>
      <Terminal
        title="spring"
        class={styles.terminal}
        ref={rises(at("4a", 0.1), 30)}
      >
        <Command at={at("4a", 0.3)} pace={0.035}>
          python euler.py
        </Command>
        <Output
          at={at("4a", 0.95)}
          lines={["energy: 10479.578"]}
          motions={() => [lights(at("4b", 2.2), 0.25)]}
        />
        <Command at={at("4a", 1.2)} pace={0.035}>
          python leapfrog.py
        </Command>
        <Output at={at("4a", 2)} lines={["energy: 0.5"]} />
      </Terminal>
      <Note class={styles.note} ref={rises(at("4a", 2.4))}>
        No errors
      </Note>
      <Note tone="bad" class={styles.wrong} ref={rises(at("4b", 3.2))}>
        should still be 0.5
      </Note>
    </>
  );
}
