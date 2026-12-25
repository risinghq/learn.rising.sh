import cover from "../../../../courses/julia/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { play } from "../kit/Stage.tsx";
import { TestRun } from "../kit/TestRun.tsx";
import { Greedy } from "./Greedy.tsx";
import { LooseList } from "./LooseList.tsx";
import { Matrix } from "./Matrix.tsx";
import { at, storyboard } from "./storyboard.ts";
import { TwoVersions } from "./TwoVersions.tsx";

/** "you repair a type, you write a small number, and you solve an equation" */
function Exercises() {
  return (
    <>
      <ExerciseList
        heading="Start with what's different"
        names={[
          "Fix the type of a sum",
          "Fix a loose struct",
          "Differentiate with dual numbers",
          "Poisson in one dimension",
        ]}
        starts={at("4a", 1)}
        step={1.8}
        leaves={at("4b", -0.2)}
      />
      <Matrix />
      <TestRun
        title="poisson"
        starts={at("4c", 0.1)}
        tests={at("4c", 0.3)}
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

/** "It takes about three hours, and you can do it one lesson at a time." */
function Ending() {
  return (
    <EndCard
      title="Julia"
      hours={3}
      course="julia"
      cover={cover}
      starts={at("5")}
      length={at("5", 0.7)}
      pace={at("5", 2)}
    />
  );
}

play(storyboard, [TwoVersions, Greedy, LooseList, Exercises, Ending]);
