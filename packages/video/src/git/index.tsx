import { play } from "../kit/Stage.tsx";
import { Chat } from "./Chat.tsx";
import { EndCard } from "./EndCard.tsx";
import { Exercises } from "./Exercises.tsx";
import { FirstCommit } from "./FirstCommit.tsx";
import { Folder } from "./Folder.tsx";
import { LostCommits } from "./LostCommits.tsx";
import { TwoAuthors } from "./TwoAuthors.tsx";
import { storyboard } from "./storyboard.ts";

play(storyboard, [
  Folder,
  FirstCommit,
  TwoAuthors,
  Chat,
  LostCommits,
  Exercises,
  EndCard,
]);
