import cover from "../../../../courses/numerical-methods/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { play } from "../kit/Stage.tsx";
import { TestRun } from "../kit/TestRun.tsx";
import { Library } from "./Library.tsx";
import { MorePoints } from "./MorePoints.tsx";
import { Runge } from "./Runge.tsx";
import { Spacing } from "./Spacing.tsx";
import { at, storyboard } from "./storyboard.ts";

/** "you write them yourself in plain Python, and a test on your own computer checks each one" */
function Exercises() {
  return (
    <>
      <ExerciseList
        heading="Write the methods yourself"
        names={[
          "Find a root by halving",
          "Draw a curve through points",
          "Estimate a slope",
          "Add up the trapezoids",
        ]}
        starts={at("5a", 2.3)}
        step={1}
        leaves={at("5b")}
      />
      <TestRun
        title="lagrange"
        starts={at("5b", 0.15)}
        checks={[
          "passes through every point",
          "a parabola is recovered from three points",
          "a line from two points",
          "one point is a constant",
          "the order of the points does not matter",
          "repeated x is rejected",
        ]}
      />
    </>
  );
}

/** "It takes about three hours, and you can do it one lesson at a time." */
function Ending() {
  return (
    <EndCard
      title="Numerical methods"
      hours={3}
      course="numerical-methods"
      cover={cover}
      starts={at("6")}
      length={at("6", 0.6)}
      pace={at("6", 1.8)}
    />
  );
}

play(storyboard, [MorePoints, Runge, Spacing, Library, Exercises, Ending]);
