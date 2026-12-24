import { Bubble } from "../kit/Bubble.tsx";
import { Card } from "../kit/Card.tsx";
import { lights, type Motion, moves, rises, unlights } from "../kit/motion.ts";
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
const FIX = "git pull --rebase";

const prints = (line: number) => at("4a", 2.15 + line * 0.05);

/** A line is selected to be copied, and steps back while the fix is typed. */
const copied = (line: number): Motion[] => [
  lights(at("4a", 3.4 + line * 0.03), 0.12),
  unlights(at("4b", 1)),
  moves(at("4d", 0.4), { opacity: 0.35 }, 0.3),
];

/** It shows the error, and later runs the answer. */
function PullError() {
  const fixed = at("4d", 1.2);

  return (
    <Terminal
      title="analysis"
      class={styles.terminal}
      scroll={moves(fixed, { y: -46 }, 0)}
    >
      <Command at={at("4a", 0.85)} pace={0.06}>
        git pull
      </Command>
      <Output at={prints(0)} step={0.05} lines={HINT} motions={copied} />
      <Output
        at={prints(HINT.length)}
        lines={[FATAL]}
        tone="bad"
        motions={() => copied(HINT.length)}
      />
      <Command prompt={prints(HINT.length)} at={at("4d", 0.5)} pace={0.033}>
        {FIX}
      </Command>
      <Output
        at={fixed}
        lines={["Successfully rebased and updated refs/heads/main."]}
        tone="good"
      />
    </Terminal>
  );
}

/**
 * "Git prints something you've never seen, so you paste it into ChatGPT"
 *
 * The two windows stand side by side, and the picture shows one at a time.
 */
export function Chat() {
  return (
    <div
      class={styles.windows}
      ref={[
        moves(at("4b"), { x: -1920 }, 0.6),
        moves(at("4d"), { x: 0 }, 0.55),
      ]}
    >
      <PullError />

      <Card title="New chat" class={styles.chat}>
        <Bubble
          class={styles.question}
          pasted="hint: You have divergent branches and need to specify how to reconcile them…"
          ref={rises(at("4b", 0.55))}
        >
          What do I do with this?
        </Bubble>
        <div class={styles.answer} ref={rises(at("4c"))}>
          You and the server both have new commits. Run:
          <br />
          <Snippet>{FIX}</Snippet>
        </div>
      </Card>
    </div>
  );
}
