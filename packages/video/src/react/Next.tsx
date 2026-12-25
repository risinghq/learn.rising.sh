import { Card } from "../kit/Card.tsx";
import { Code, Source } from "../kit/Code.tsx";
import { Cursor } from "../kit/Cursor.tsx";
import { lights, rises, travels } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Output, Terminal } from "../kit/Terminal.tsx";
import { Pane, shows, Windows } from "../kit/Windows.tsx";
import { Button, presses } from "./Button.tsx";
import styles from "./Next.module.css";
import { at } from "./storyboard.ts";

const clicks = [at("4b", 1.05), at("4b", 1.4)];

/** "An AI can fix that button for you." */
function Fix() {
  return (
    <Code title="App.jsx" class={styles.fix} ref={rises(at("4a", 0.1), 30)}>
      <Source>{"function addOne() {\n  "}</Source>
      <Source at={at("4a", 0.45)} pace={0.025} ref={lights(at("4a", 1.2), 0.2)}>
        {"setScore((s) => s + 1);"}
      </Source>
      <Source>{"\n}"}</Source>
    </Code>
  );
}

/** "But the next one is a cart that never updates" */
function Cart() {
  return (
    <>
      <Card title="Cart" class={styles.cart}>
        <Button class={styles.add} ref={clicks.flatMap(presses)}>
          Add apple
        </Button>
        <div class={styles.empty}>Your cart is empty.</div>
      </Card>
      <Note tone="bad" class={styles.note} ref={rises(at("4b", 1.45))}>
        Two clicks, still empty
      </Note>
      <Cursor
        ref={[
          travels(0, { x: 1100, y: 1110 }, 0),
          travels(at("4b", 0.2), { x: 1000, y: 365 }, 0.75),
        ]}
      />
    </>
  );
}

/** "and then a chat that keeps reconnecting" */
function Chat() {
  const log = Array.from(
    { length: 8 },
    (_, index) => `${index % 2 ? "close" : "open "} wss://chat.dev/general`,
  );

  return (
    <Terminal title="Chat log" class={styles.chat}>
      <Output at={at("4c", 0.5)} step={0.3} lines={log} />
    </Terminal>
  );
}

export function Next() {
  return (
    <Windows ref={[shows(at("4b"), 1), shows(at("4c"), 2)]}>
      <Pane>
        <Fix />
      </Pane>
      <Pane>
        <Cart />
      </Pane>
      <Pane>
        <Chat />
      </Pane>
    </Windows>
  );
}
