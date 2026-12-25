import { For } from "solid-js";
import { Card } from "../kit/Card.tsx";
import { Code, Source } from "../kit/Code.tsx";
import { Cursor } from "../kit/Cursor.tsx";
import {
  appears,
  glows,
  moves,
  pops,
  rises,
  travels,
  vanishes,
} from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Stack } from "../kit/Stack.tsx";
import { Button, presses } from "./Button.tsx";
import styles from "./Scoreboard.module.css";
import { at } from "./storyboard.ts";

const BEFORE = `\
const [score, setScore] = useState(0);

function addOne() {
  setScore(score + 1);
}

function addThree() {
`;
const AFTER = `\
}

<button onClick={addThree}>+3</button>`;

const click = at("1c", 0.4);

/** "and it has a button that's worth three points" */
function Board() {
  return (
    <Card
      title="Scoreboard"
      class={styles.board}
      ref={[rises(0, 30), moves(at("1b", -0.1), { x: -565 }, 0.6)]}
    >
      <div class={styles.score}>
        <Stack>
          <span ref={vanishes(click)}>0</span>
          <span ref={appears(click)}>1</span>
        </Stack>
      </div>
      <Button class={styles.add} ref={[pops(at("1a", 1.9)), ...presses(click)]}>
        +3
      </Button>
    </Card>
  );
}

/** "In the code, the button adds one, and then it adds one, and then it adds one." */
export function Scoreboard() {
  return (
    <>
      <Board />
      <Code title="App.jsx" class={styles.code} ref={rises(at("1b", 0.2), 30)}>
        <Source>{BEFORE}</Source>
        <For each={[1.2, 2.1, 3.2]}>
          {(after) => (
            <>
              {"  "}
              <Source ref={glows(at("1b", after))}>addOne();</Source>
              {"\n"}
            </>
          )}
        </For>
        <Source>{AFTER}</Source>
      </Code>
      <Note class={styles.quiet} ref={rises(at("1d", 0.1))}>
        No errors
      </Note>
      <Cursor
        ref={[
          travels(0, { x: 560, y: 1110 }, 0),
          travels(at("1b", 3.7), { x: 430, y: 665 }, 1),
          travels(at("1d", 0.3), { x: 500, y: 1110 }, 0.9),
        ]}
      />
    </>
  );
}
