import { play } from "../kit/Stage.tsx";
import { Chat } from "./Chat.tsx";
import { EndCard } from "./EndCard.tsx";
import { Exercises } from "./Exercises.tsx";
import { Folder } from "./Folder.tsx";
import { LostCommits } from "./LostCommits.tsx";
import { SharedCode } from "./SharedCode.tsx";
import { storyboard } from "./storyboard.ts";

play(storyboard, [Folder, SharedCode, Chat, LostCommits, Exercises, EndCard]);
