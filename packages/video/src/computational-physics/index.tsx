import cover from "../../../../courses/computational-physics/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { play } from "../kit/Stage.tsx";
import { TestRun } from "../kit/TestRun.tsx";
import { Comet } from "./Comet.tsx";
import { NoError } from "./NoError.tsx";
import { Spring } from "./Spring.tsx";
import { Stars } from "./Stars.tsx";
import { at, storyboard } from "./storyboard.ts";

/** "You write each simulation yourself, and a test checks the numbers." */
function Exercises() {
  return (
    <>
      <ExerciseList
        heading="Write each simulation yourself"
        names={[
          "Write a leapfrog step",
          "Measure the pendulum's period",
          "Move a planet",
          "Close the figure eight",
        ]}
        starts={at("5a", 1)}
        step={0.75}
        leaves={at("5b", -0.2)}
      />
      <Stars />
      <TestRun
        title="figure-eight"
        starts={at("5c", 0.15)}
        tests={at("5c", 0.4)}
        checks={[
          "one step of two bodies",
          "each body takes the next place after a third of the period",
          "the eight closes after one period",
          "energy and momentum hold over three periods",
          "the given arrays stay unchanged",
        ]}
      />
    </>
  );
}

/** "It takes about twenty three hours, and you can do it one lesson at a time." */
function Ending() {
  return (
    <EndCard
      title="Computational physics"
      hours={23}
      course="computational-physics"
      cover={cover}
      starts={at("6")}
      length={at("6", 0.7)}
      pace={at("6", 2.2)}
    />
  );
}

play(storyboard, [Spring, Comet, NoError, Exercises, Ending]);
