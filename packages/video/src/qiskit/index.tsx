import cover from "../../../../courses/qiskit/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { play } from "../kit/Stage.tsx";
import { BitOrder } from "./BitOrder.tsx";
import { Exercises } from "./Exercises.tsx";
import { Open } from "./Open.tsx";
import { Rewritten } from "./Rewritten.tsx";
import { at, storyboard } from "./storyboard.ts";

/** "It takes about forty hours, and you can do it one lesson at a time." */
function Ending() {
  return (
    <EndCard
      title="Qiskit"
      hours={40}
      course="qiskit"
      cover={cover}
      starts={at("5")}
      length={at("5", 0.4)}
      pace={at("5", 2)}
    />
  );
}

play(storyboard, [BitOrder, Open, Rewritten, Exercises, Ending]);
