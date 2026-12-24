import { Bubble } from "../kit/Bubble.tsx";
import { Card } from "../kit/Card.tsx";
import { Cursor } from "../kit/Cursor.tsx";
import { FolderIcon } from "../kit/Icons.tsx";
import {
  appears,
  glows,
  lights,
  type Motions,
  moves,
  pulses,
  rises,
  settles,
  slides,
  travels,
  unlights,
} from "../kit/motion.ts";
import styles from "./Folder.module.css";
import { at } from "./storyboard.ts";

const ROW = 132;
const FIRST_COPY = at("1b");
const SECOND_COPY = at("1b", 2.2);

/** Where the pointer rests, clear of the longest name. */
const DATA = { x: 960, y: 218 };
const ANALYSIS = { x: 860, y: 350 };

const copied = (start: number) => [appears(start), slides(start, { y: -ROW })];

/** A folder is lit from the click until its copy has been dragged out. */
const dragged = (start: number) => [
  lights(start - 0.45, 0.1),
  unlights(start + 0.6, 0.25),
];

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

/** It looks over the folders, drags out a copy and a copy of that, and points at the odd date. */
function Hand() {
  return (
    <Cursor
      ref={[
        travels(0, { x: 1500, y: 1110 }, 0),
        travels(at("1a", 0.2), DATA, 1.6),
        travels(at("1a", 3.3), ANALYSIS, 0.8),
        moves(FIRST_COPY, { y: ANALYSIS.y + ROW }, 0.6),
        moves(SECOND_COPY, { y: ANALYSIS.y + 2 * ROW }, 0.6),
        travels(at("1b", 3.4), { x: 1590, y: ANALYSIS.y + 2 * ROW + 24 }, 1),
        travels(at("1c", 2), { x: 1960, y: 960 }, 1),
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
          ref={[rises(0.35, 30), glows(at("1a", 1.5))]}
        />
        <File
          name="analysis"
          date="11 Mar"
          age="used"
          ref={[rises(0.55, 30), ...dragged(FIRST_COPY)]}
        />
        <File
          name="analysis_final"
          date="28 Apr"
          age="recent"
          ref={[...copied(FIRST_COPY), ...dragged(SECOND_COPY)]}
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
