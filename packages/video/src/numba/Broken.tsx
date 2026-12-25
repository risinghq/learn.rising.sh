import { Code, Source } from "../kit/Code.tsx";
import { lights, rises } from "../kit/motion.ts";
import { Note } from "../kit/Note.tsx";
import { Command, Output, Terminal } from "../kit/Terminal.tsx";
import { Pane, shows, Windows } from "../kit/Windows.tsx";
import styles from "./Broken.module.css";
import { at } from "./storyboard.ts";

/** What Numba prints for the function in the second window. */
const ERRORS = `\
numba.core.errors.TypingError: Failed in nopython mode pipeline (step: nopython frontend)
Can't unify return type from the following types: Literal[int](0), array(float64, 1d, C)
Return of: IR name '$244return_value.22', type 'array(float64, 1d, C)', location:
File "rescale.py", line 9:
def rescale(x, lo, hi):
    <source elided>
        return 0
    return lo + (x - x.min()) * (hi - lo) / (x.max() - x.min())
    ^
Return of: IR name '$76return_value.1', type 'Literal[int](0)', location:
File "rescale.py", line 8:
def rescale(x, lo, hi):
    <source elided>
    if x.max() == x.min():
        return 0
        ^
During: Pass nopython_type_inference`.split("\n");

/** "This one returns a zero in one place and an array in another" */
function Rescale() {
  return (
    <>
      <Code title="rescale.py" class={styles.code}>
        <Source>
          {
            "@njit\ndef rescale(x, lo, hi):\n    if x.max() == x.min():\n        return "
          }
        </Source>
        <Source ref={lights(at("4b", 1.1), 0.2)}>0</Source>
        <Source>{"\n    return "}</Source>
        <Source ref={lights(at("4b", 2.6), 0.2)}>
          {"lo + (x - x.min()) * (hi - lo) / (x.max() - x.min())"}
        </Source>
      </Code>
      <Note class={styles.python} ref={rises(at("4b", 4))}>
        Python: either one is fine
      </Note>
      <Note tone="bad" class={styles.numba} ref={rises(at("4b", 5.8))}>
        Numba: which one is it?
      </Note>
    </>
  );
}

/** "Or you run the loop on all your cores, and it's fast, and the answer is wrong." */
function Histogram() {
  return (
    <>
      <Terminal title="histogram on every core" class={styles.histogram}>
        <Command at={at("4c", 0.7)} pace={0.035}>
          python histogram.py
        </Command>
        <Output at={at("4c", 2.2)} lines={["values:  10000000"]} />
        <Output
          at={at("4c", 2.2)}
          lines={["counted: 4400265"]}
          motions={() => [lights(at("4c", 4), 0.2)]}
        />
      </Terminal>
      <Note tone="bad" class={styles.lost} ref={rises(at("4c", 4))}>
        More than half are missing
      </Note>
    </>
  );
}

/** "on some functions, that same word gives you a page of strange errors" */
export function Broken() {
  return (
    <Windows ref={[shows(at("4b"), 1), shows(at("4c"), 2)]}>
      <Pane>
        <Terminal title="rescale" class={styles.errors}>
          <Command at={at("4a", 1)} pace={0.025}>
            python rescale.py
          </Command>
          <Output at={at("4a", 2.4)} step={0.03} lines={ERRORS} tone="bad" />
        </Terminal>
      </Pane>
      <Pane>
        <Rescale />
      </Pane>
      <Pane>
        <Histogram />
      </Pane>
    </Windows>
  );
}
