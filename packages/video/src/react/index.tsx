import cover from "../../../../courses/react/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { play } from "../kit/Stage.tsx";
import { TestRun } from "../kit/TestRun.tsx";
import { Next } from "./Next.tsx";
import { Runs } from "./Runs.tsx";
import { Scoreboard } from "./Scoreboard.tsx";
import { at, storyboard } from "./storyboard.ts";
import { Tangle } from "./Tangle.tsx";

/** "We give you components that are already broken, you fix them on your own computer" */
function Exercises() {
  return (
    <>
      <ExerciseList
        heading="Already broken"
        names={[
          "Fix the add-three button",
          "The cart that does not update",
          "The chat that keeps reconnecting",
          "Fix the prices that never change",
        ]}
        starts={at("5a", 1)}
        step={0.6}
        leaves={at("5b", -0.2)}
      />
      <TestRun
        title="fix-add-three"
        starts={at("5b", 0.15)}
        checks={[
          "the score starts at 0",
          "one click adds 3",
          "two clicks add 6",
        ]}
      />
    </>
  );
}

/** "It takes about four hours, and you can do it one lesson at a time." */
function Ending() {
  return (
    <EndCard
      title="React"
      hours={4}
      course="react"
      cover={cover}
      starts={at("6")}
      length={at("6", 0.7)}
      pace={at("6", 2)}
    />
  );
}

play(storyboard, [Scoreboard, Tangle, Runs, Next, Exercises, Ending]);
