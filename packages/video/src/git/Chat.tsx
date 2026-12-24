import { Bubble } from "../kit/Bubble.tsx";
import { Card } from "../kit/Card.tsx";
import { PassedIcon } from "../kit/Icons.tsx";
import { fadesIn, fadesOut, rises } from "../kit/motion.ts";
import { Snippet } from "../kit/Snippet.tsx";
import { Command, Output, Terminal } from "../kit/Terminal.tsx";
import styles from "./Chat.module.css";
import { at } from "./storyboard.ts";

/** Copied from a real run, as is every other output here. */
const HINT = `\
hint: You have divergent branches and need to specify how to reconcile them.
hint: You can do so by running one of the following commands sometime before
hint: your next pull:
hint:
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
hint:
hint: You can replace "git config" with "git config --global" to set a default
hint: preference for all repositories. You can also pass --rebase, --no-rebase,
hint: or --ff-only on the command line to override the configured default per
hint: invocation.`.split("\n");

const FATAL = "fatal: Need to specify how to reconcile divergent branches.";

const prints = (line: number) => at("4a", 2.15 + line * 0.05);
const selected = (line: number) => at("4a", 3.85 + line * 0.03);

function PullError() {
  return (
    <Terminal
      title="analysis"
      class={styles.terminal}
      ref={fadesOut(at("4b"), 0.25)}
    >
      <Command at={at("4a", 0.85)} pace={0.06}>
        git pull
      </Command>
      <Output at={prints(0)} step={0.05} lines={HINT} lit={selected} />
      <Output
        at={prints(HINT.length)}
        lines={[FATAL]}
        tone="bad"
        lit={() => selected(HINT.length)}
      />
    </Terminal>
  );
}

/** "Git prints something you've never seen, so you paste it into ChatGPT" */
export function Chat() {
  return (
    <>
      <PullError />

      <Card title="New chat" class={styles.chat} ref={rises(at("4b", 0.1), 40)}>
        <Bubble
          class={styles.question}
          quote="hint: You have divergent branches and need to specify how…"
          ref={rises(at("4b", 0.35))}
        >
          What do I do with this?
        </Bubble>
        <div class={styles.answer} ref={rises(at("4c"))}>
          You and the server both have new commits. Run:
          <br />
          <Snippet>git pull --rebase</Snippet>
        </div>
        <div class={styles.result} ref={fadesIn(at("4c", 1.75), 0.25)}>
          <span class={styles.icon}>
            <PassedIcon />
          </span>
          Successfully rebased and updated refs/heads/main.
        </div>
      </Card>
    </>
  );
}
