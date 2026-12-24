import { Bubble } from "../kit/Bubble.tsx";
import { Card } from "../kit/Card.tsx";
import { FolderIcon } from "../kit/Icons.tsx";
import { glows, lights, type Motions, pulses, rises } from "../kit/motion.ts";
import styles from "./Folder.module.css";
import { at } from "./storyboard.ts";

function File(props: {
  name: string;
  date: string;
  age: "old" | "used" | "recent";
  ref?: Motions;
  dateRef?: Motions;
}) {
  return (
    <div class={[styles.file, styles[props.age]]} ref={props.ref}>
      <span class={styles.icon}>
        <FolderIcon />
      </span>
      <span>{props.name}</span>
      <span class={styles.date} ref={props.dateRef}>
        {props.date}
      </span>
    </div>
  );
}

/** "analysis final two, which is somehow older than analysis final" */
export function Folder() {
  return (
    <>
      <Card title="my-paper" aside="Modified" class={styles.folder}>
        <File name="data" date="3 Feb" age="old" />
        <File
          name="analysis"
          date="11 Mar"
          age="used"
          ref={glows(at("1a", 3.6))}
        />
        <File
          name="analysis_final"
          date="28 Apr"
          age="recent"
          ref={rises(at("1b"), 14)}
        />
        <File
          name="analysis_final_2"
          date="16 Apr"
          age="recent"
          ref={rises(at("1b", 2.2), 14)}
          dateRef={[lights(at("1c")), pulses(at("1c"))]}
        />
      </Card>

      <Bubble class={styles.question} ref={rises(at("1d"))}>
        Which one made Figure 2?
      </Bubble>
    </>
  );
}
