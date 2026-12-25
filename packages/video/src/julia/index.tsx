import cover from "../../../../courses/julia/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { play } from "../kit/Stage.tsx";
import { TestRun } from "../kit/TestRun.tsx";
import { DualNumber } from "./DualNumber.tsx";
import { Greedy } from "./Greedy.tsx";
import { LooseList } from "./LooseList.tsx";
import { Matrix } from "./Matrix.tsx";
import { at, storyboard } from "./storyboard.ts";

/** "you write that number yourself, you repair code that hides its types" */
function Exercises() {
  return (
    <>
      <ExerciseList
        heading="What you write"
        names={[
          "Differentiate with dual numbers",
          "Fix a loose struct",
          "Fix the type of a sum",
          "Poisson in one dimension",
        ]}
        starts={at("6a", 1.7)}
        step={0.9}
        leaves={at("6b", -0.2)}
      />
      <Matrix />
      <TestRun
        title="poisson"
        starts={at("6c", 0.1)}
        tests={at("6c", 0.3)}
        checks={[
          "constant source gives a parabola",
          "a sine source gives a sine",
          "the answer has one value per interior point",
          "a long grid finishes",
        ]}
      />
    </>
  );
}

/** The voice has said the hours, and this card keeps them. */
function Ending() {
  return (
    <EndCard
      title="Julia"
      hours={3}
      course="julia"
      cover={cover}
      starts={at("7")}
      length={at("7", 0.3)}
      pace={at("7", 0.8)}
    />
  );
}

play(storyboard, [DualNumber, Greedy, LooseList, Exercises, Ending]);
