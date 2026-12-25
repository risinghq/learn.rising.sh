import cover from "../../../../courses/react/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { play } from "../kit/Stage.tsx";
import { TestRun } from "../kit/TestRun.tsx";
import { Broken } from "./Broken.tsx";
import { Messages } from "./Messages.tsx";
import { at, storyboard } from "./storyboard.ts";
import { Tangle } from "./Tangle.tsx";

/** "the components are already broken, and you fix them until the tests pass" */
function Exercises() {
  return (
    <>
      <ExerciseList
        heading="Already broken"
        names={[
          "The cart that does not update",
          "The chat that keeps reconnecting",
          "Fix the prices that never change",
          "Fix the add-three button",
        ]}
        starts={at("5a", 0.5)}
        step={0.3}
        leaves={at("5b", -0.2)}
      />
      <Broken />
      <TestRun
        title="fix-reconnect"
        starts={at("5d", 0.1)}
        checks={[
          "it connects to the room",
          "rendering again with the same props keeps the connection",
          "a new room closes the old connection and opens one",
          "a new host reconnects too",
          "leaving the screen closes the connection",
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
      length={at("6", 0.5)}
      pace={at("6", 1.5)}
    />
  );
}

play(storyboard, [Messages, Tangle, Exercises, Ending]);
