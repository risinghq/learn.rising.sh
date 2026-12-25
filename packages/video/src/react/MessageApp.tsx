import { Card } from "../kit/Card.tsx";
import { Caret, Source } from "../kit/Code.tsx";
import { lights, returns, rises, unlights, vanishes } from "../kit/motion.ts";
import { Stack } from "../kit/Stack.tsx";
import styles from "./MessageApp.module.css";
import { clicks, DRAFT, withAna, withBoss } from "./moments.ts";
import { at } from "./storyboard.ts";

const TYPES = { starts: 0.7, pace: 0.085 };

function Person(props: { name: string; open: typeof withAna }) {
  return (
    <div class={styles.person}>
      <div class={styles.open} ref={props.open} />
      <span class={styles.initial}>{props.name.replace("Dr. ", "")[0]}</span>
      <span class={styles.name}>{props.name}</span>
    </div>
  );
}

function Conversation(props: {
  name: string;
  message: string;
  open: typeof withAna;
}) {
  return (
    <div ref={props.open}>
      <div class={styles.header}>{props.name}</div>
      <div class={styles.received}>{props.message}</div>
    </div>
  );
}

/** The box at the bottom. Its draft belongs to Ana. */
function Composer() {
  return (
    <div class={styles.composer}>
      <div class={styles.box}>
        <Stack>
          <span ref={vanishes(clicks.after)}>
            <Source
              at={TYPES.starts}
              pace={TYPES.pace}
              inserts
              ref={[lights(at("1b", 2.7), 0.25), unlights(at("1c", 0.8))]}
            >
              {DRAFT}
            </Source>
            <Caret from={0.4} to={clicks.before} />
          </span>
          <span
            class={styles.placeholder}
            ref={[vanishes(0), returns(clicks.after)]}
          >
            <Source ref={lights(at("3b", 3.5), 0.25)}>Write a message</Source>
          </span>
        </Stack>
      </div>
      <div class={styles.send}>Send</div>
    </div>
  );
}

/** "You're writing a message to Ana, and it's about your boss." */
export function MessageApp() {
  return (
    <Card title="Messages" class={styles.app} ref={rises(0, 30)}>
      <div class={styles.people}>
        <Person name="Ana" open={withAna} />
        <Person name="Dr. Ruiz" open={withBoss} />
      </div>
      <Conversation name="Ana" message="How was your week?" open={withAna} />
      <Conversation
        name="Dr. Ruiz"
        message="Can you send me the figures?"
        open={withBoss}
      />
      <Composer />
    </Card>
  );
}
