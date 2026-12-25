import cover from "../../../../courses/numba/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { play } from "../kit/Stage.tsx";
import { TestRun } from "../kit/TestRun.tsx";
import { Broken } from "./Broken.tsx";
import { OneWord } from "./OneWord.tsx";
import { Origin } from "./Origin.tsx";
import { Pairs } from "./Pairs.tsx";
import { at, storyboard } from "./storyboard.ts";

/** "you fix them on your own computer, and a test checks that they're fast and still right" */
function Exercises() {
  return (
    <>
      <ExerciseList
        heading="Slow, or broken"
        names={[
          "Compile the pair energy",
          "A function that will not compile",
          "A histogram on every core",
          "Escape time, faster",
        ]}
        starts={at("5a", 1)}
        step={0.75}
        leaves={at("5b", -0.2)}
      />
      <TestRun
        title="pair-energy"
        starts={at("5b", 0.15)}
        checks={[
          "three charges sum each pair once",
          "a lone charge has no energy",
          "scattered charges match plain python",
          "runs a hundred times faster than plain python",
        ]}
      />
    </>
  );
}

/** "It takes about three hours, and you can do it one lesson at a time." */
function Ending() {
  return (
    <EndCard
      title="Numba"
      hours={3}
      course="numba"
      cover={cover}
      starts={at("6")}
      length={at("6", 0.7)}
      pace={at("6", 2)}
    />
  );
}

play(storyboard, [Pairs, OneWord, Origin, Broken, Exercises, Ending]);
