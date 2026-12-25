import cover from "../../../../courses/system-design/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { ExerciseList } from "../kit/ExerciseList.tsx";
import { play } from "../kit/Stage.tsx";
import { Boxes } from "./Boxes.tsx";
import { HotLink } from "./HotLink.tsx";
import { Reasons } from "./Reasons.tsx";
import { Spikes } from "./Spikes.tsx";
import { at, storyboard } from "./storyboard.ts";

/** "You design that link service one piece at a time" */
function Exercises() {
  return (
    <>
      <ExerciseList
        heading="One piece at a time"
        names={[
          "Size a URL shortener",
          "Cache the shortener's redirects",
          "Shard the link store",
          "Survive a celebrity link",
        ]}
        starts={at("4a", 1)}
        step={0.6}
        leaves={at("4b", -0.25)}
      />
      <Reasons />
    </>
  );
}

/** "It takes about three hours, and you can do it one lesson at a time." */
function Ending() {
  return (
    <EndCard
      title="System design"
      hours={3}
      course="system-design"
      cover={cover}
      starts={at("5")}
      length={at("5", 0.7)}
      pace={at("5", 2)}
    />
  );
}

play(storyboard, [HotLink, Spikes, Boxes, Exercises, Ending]);
