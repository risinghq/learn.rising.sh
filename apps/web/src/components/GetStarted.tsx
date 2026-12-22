import { For } from "solid-js";
import { INSTALL_COMMAND } from "@learn/course/site";
import { GUIDE_ID, hideGuide } from "../lib/preferences";
import { Command } from "./Copy";
import styles from "./GetStarted.module.css";

/** A full load, so the head script sees the anchor and shows a guide the learner hid. */
export function GetStartedLink(props: { page: string }) {
  return (
    <span class={styles.link}>
      New to rising?{" "}
      <a href={`${props.page}#${GUIDE_ID}`} rel="external">
        Get started
      </a>
    </span>
  );
}

type Step = { title: string; text: string; command: string };

/** For the catalog, `example` is the course the second step names; on a course
 * page, `course` makes that step start this course. */
export function GetStarted(props: {
  example: string;
  course?: { title: string };
}) {
  const steps = (): Step[] => [
    {
      title: "Install rising",
      text: "If it prints a command for your PATH, run that too. Install again any time to update.",
      command: INSTALL_COMMAND,
    },
    props.course
      ? {
          title: "Start this course",
          text: `Creates the first ${props.course.title} exercise you haven't solved and prints where it is.`,
          command: `rising next ${props.example}`,
        }
      : {
          title: "Pick a course",
          text: `Creates the first exercise you haven't solved and prints where it is. Use any course below in place of ${props.example}.`,
          command: `rising next ${props.example}`,
        },
    {
      title: "Solve it",
      text: "Go into the folder it printed and open the exercise in your editor. rising watch checks it again after every save.",
      command: "rising watch",
    },
  ];
  return (
    <section id={GUIDE_ID} class={styles.guide} aria-labelledby="guide-title">
      <header class={styles.head}>
        <h2 id="guide-title">Get started</h2>
        <button type="button" class="button ghost" onClick={hideGuide}>
          Hide
        </button>
      </header>
      <ol class={styles.steps}>
        <For each={steps()}>
          {(step) => (
            <li>
              <div class={styles.step}>
                <div class={styles.text}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
                <Command lines={[step.command]} class={styles.command} />
              </div>
            </li>
          )}
        </For>
      </ol>
      <p class={styles.foot}>
        Signing in is optional. After your first exercise, run{" "}
        <code class="inline-code">rising login</code>. It opens this site to
        confirm a code, and your progress shows up here.
      </p>
    </section>
  );
}
