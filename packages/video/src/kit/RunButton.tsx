import { type Motions, presses, returns, vanishes } from "./motion.ts";
import { PlayIcon, StopIcon } from "./Icons.tsx";
import styles from "./RunButton.module.css";
import { Stack } from "./Stack.tsx";

/** One run of a program, in seconds of the video. */
interface Period {
  starts: number;
  ends: number;
  /** A pointer stops it. Otherwise the program ends by itself. */
  stopped?: boolean;
}

/** The button of a window that runs a program: Run, and Stop while it runs. */
export function RunButton(props: { runs: Period[] }) {
  const pressed = () =>
    props.runs.flatMap(({ starts, ends, stopped }) => [
      ...presses(starts),
      ...(stopped ? presses(ends) : []),
    ]);
  const idle = (): Motions =>
    props.runs.flatMap(({ starts, ends }) => [vanishes(starts), returns(ends)]);
  const busy = (): Motions => [
    vanishes(0),
    ...props.runs.flatMap(({ starts, ends }) => [
      returns(starts),
      vanishes(ends),
    ]),
  ];

  return (
    <div class={styles.button} ref={pressed()}>
      <Stack>
        <span class={styles.face} ref={idle()}>
          <PlayIcon />
          Run
        </span>
        <span class={[styles.face, styles.stop]} ref={busy()}>
          <StopIcon />
          Stop
        </span>
      </Stack>
    </div>
  );
}
