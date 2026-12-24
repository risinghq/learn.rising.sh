import { Bubble } from "../kit/Bubble.tsx";
import { Card } from "../kit/Card.tsx";
import { Cursor } from "../kit/Cursor.tsx";
import { FolderIcon } from "../kit/Icons.tsx";
import {
  appears,
  fadesIn,
  fadesOut,
  glows,
  lights,
  type Motions,
  moves,
  presses,
  pulses,
  rises,
  settles,
  slides,
  travels,
} from "../kit/motion.ts";
import styles from "./Folder.module.css";
import { at } from "./storyboard.ts";

const ROW = 132;
const FIRST_COPY = at("1b");
const SECOND_COPY = at("1b", 2.2);

/** Where the pointer rests, clear of the longest name. */
const DATA = { x: 960, y: 290 };
const ANALYSIS = { x: 860, y: 415 };

const copied = (start: number) => [appears(start), slides(start, { y: -ROW })];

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

/** It looks over the folders, drags two copies out of `analysis`, and points at the odd date. */
function Hand() {
  return (
    <Cursor
      ref={[
        travels(0, { x: 1250, y: 960 }, 0),
        fadesIn(at("1a", 0.6), 0.25),
        travels(at("1a", 0.7), DATA, 1.3),
        travels(at("1a", 2.9), ANALYSIS, 0.7),
        presses(at("1a", 3.95)),
        moves(FIRST_COPY, { y: ANALYSIS.y + ROW }, 0.6),
        moves(SECOND_COPY, { y: ANALYSIS.y + 2 * ROW }, 0.6),
        travels(at("1b", 3.4), { x: 1570, y: ANALYSIS.y + 2 * ROW + 20 }, 1),
        fadesOut(at("1c", 1.6)),
      ]}
    />
  );
}

/** "analysis final two, which is somehow older than analysis final" */
export function Folder() {
  return (
    <>
      <Card
        title="my-paper"
        aside="Modified"
        class={styles.folder}
        ref={settles(0)}
      >
        <File
          name="data"
          date="3 Feb"
          age="old"
          ref={[rises(0.35, 30), glows(at("1a", 1.8))]}
        />
        <File
          name="analysis"
          date="11 Mar"
          age="used"
          ref={[rises(0.55, 30), glows(at("1a", 4))]}
        />
        <File
          name="analysis_final"
          date="28 Apr"
          age="recent"
          ref={copied(FIRST_COPY)}
        />
        <File
          name="analysis_final_2"
          date="16 Apr"
          age="recent"
          ref={copied(SECOND_COPY)}
          dateRef={[lights(at("1c")), pulses(at("1c"))]}
        />
      </Card>

      <Bubble class={styles.question} ref={rises(at("1d"))}>
        Which one made Figure 2?
      </Bubble>

      <Hand />
    </>
  );
}
