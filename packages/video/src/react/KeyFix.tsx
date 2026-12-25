import { Caret, Code, Source } from "../kit/Code.tsx";
import { fadesOut, lights, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import styles from "./KeyFix.module.css";
import { at } from "./storyboard.ts";

const BEFORE = `\
function Messages() {
  const [person, setPerson] = useState(people[0]);

  return (
    <>
      <People onPick={setPerson} />
      <Chat`;
const AFTER = `\
 person={person} />
    </>
  );
}`;

/** "the code looks fine", and later "The fix is one line. You give the chat a key" */
export function KeyFix() {
  const typed = at("3a", 2.4);

  return (
    <>
      <Code title="Messages.jsx" class={styles.code}>
        <Source>{BEFORE}</Source>
        <Source at={typed} pace={0.055} inserts ref={lights(at("3a", 4), 0.25)}>
          {" key={person.id}"}
        </Source>
        <Caret from={at("3a", 1.7)} to={at("3a", 4)} />
        <Source>{AFTER}</Source>
      </Code>
      <Note
        class={styles.quiet}
        ref={[rises(at("1c", 0.65)), fadesOut(at("2b"))]}
      >
        No errors
      </Note>
    </>
  );
}
