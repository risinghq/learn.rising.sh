import { Code, Source } from "../kit/Code.tsx";
import { appears, lights, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import styles from "./Library.module.css";
import { at } from "./storyboard.ts";

const IMPORT = "from scipy.interpolate import BarycentricInterpolator";

/** "There are libraries that do this for you. But when the answer looks strange…" */
export function Library() {
  return (
    <>
      <Code title="curve.py" class={styles.code}>
        <Source at={at("4", 0.2)} pace={0.012}>
          {`${IMPORT}\n\n`}
        </Source>
        <Source at={at("4", 1)} pace={0.015}>
          {"curve = BarycentricInterpolator(x, y)\n"}
        </Source>
        <Source at={at("4", 1.8)} pace={0.02}>
          {"print(curve(0.97))\n\n"}
        </Source>
        <span class={styles.answer} ref={appears(at("4", 2.7))}>
          <Source ref={lights(at("4", 3.6), 0.2)}>-58.54470773129228</Source>
        </span>
      </Code>
      <Note tone="bad" class={styles.truth} ref={rises(at("4", 4.1))}>
        The real value is 0.04
      </Note>
    </>
  );
}
