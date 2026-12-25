import { Code, Source } from "../kit/Code.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { fadesOut, lights, rises } from "../kit/motion.ts";
import { TestRun } from "../kit/TestRun.tsx";
import styles from "./Exercises.module.css";
import { at } from "./storyboard.ts";

/** "You build small circuits, some of them start out broken, and a test tells you when they're right." */
export function Exercises() {
  return (
    <>
      <ExerciseList
        heading="Small circuits"
        names={[
          "Fix the Bell state",
          "From qubit 2 to bit 0",
          "Prepare the state 011",
          "Read the bit string",
        ]}
        starts={at("4a", 1)}
        step={0.6}
        leaves={at("4b", -0.2)}
      />
      <div ref={fadesOut(at("4c", -0.15), 0.25)}>
        <TestRun
          title="bell-broken"
          starts={at("4b", 0.1)}
          checks={[
            "qubits always agree",
            "state is 00 plus 11",
            "outcomes are balanced",
          ]}
        />
      </div>
      <Code
        title="On a real quantum computer"
        class={styles.code}
        ref={rises(at("4c", 0.1), 30)}
      >
        <Source at={at("4c", 0.3)} pace={0.012}>
          {
            "service = QiskitRuntimeService()\n\nbackend = service.least_busy(\n    "
          }
        </Source>
        <Source
          at={at("4c", 1.15)}
          pace={0.012}
          ref={lights(at("4c", 1.7), 0.25)}
        >
          simulator=False
        </Source>
        <Source at={at("4c", 1.35)} pace={0.012}>
          {", operational=True\n)"}
        </Source>
      </Code>
    </>
  );
}
