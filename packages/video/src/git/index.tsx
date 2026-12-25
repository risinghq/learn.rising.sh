import cover from "../../../../courses/git/art/cover.webp";
import { EndCard } from "../kit/EndCard.tsx";
import { play } from "../kit/Stage.tsx";
import { Chat } from "./Chat.tsx";
import { Exercises } from "./Exercises.tsx";
import { Folder } from "./Folder.tsx";
import { LostCommits } from "./LostCommits.tsx";
import { SharedCode } from "./SharedCode.tsx";
import { at, storyboard } from "./storyboard.ts";

/** "It takes about six hours, and you can do it one lesson at a time." */
function Ending() {
  return (
    <EndCard
      title="Git"
      hours={6}
      course="git"
      cover={cover}
      starts={at("7")}
      length={at("7", 0.6)}
      pace={at("7", 1.8)}
    />
  );
}

play(storyboard, [Folder, SharedCode, Chat, LostCommits, Exercises, Ending]);
