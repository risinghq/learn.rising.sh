import { Cursor } from "../kit/Cursor.tsx";
import { travels } from "../kit/motion.ts";
import { Pane, shows, Windows } from "../kit/Windows.tsx";
import { KeyFix } from "./KeyFix.tsx";
import { MessageApp } from "./MessageApp.tsx";
import { clicks } from "./moments.ts";
import { SameChat } from "./SameChat.tsx";
import { at } from "./storyboard.ts";

/** What the pointer visits, and where its tip lands. */
const POINTER = {
  below: { x: 1500, y: 1110 },
  boss: { x: 440, y: 368 },
  send: { x: 1640, y: 780 },
  chatTag: { x: 568, y: 555 },
  besideTag: { x: 640, y: 690 },
};

/** Opens the wrong chat, nearly sends the message, and comes back to fix it. */
function Hand() {
  return (
    <Cursor
      ref={[
        travels(0, POINTER.below, 0),
        travels(clicks.before - 1.6, POINTER.boss, 1.45),
        travels(at("1b", 4.3), POINTER.send, 1),
        travels(at("1c", 0.1), POINTER.below, 0.7),
        travels(at("3a", 0.5), POINTER.chatTag, 1.1),
        travels(at("3a", 1.9), POINTER.besideTag, 0.4),
        travels(clicks.after - 1, POINTER.boss, 0.9),
        travels(clicks.after + 0.7, POINTER.below, 0.9),
      ]}
    />
  );
}

/** The app, its code, and the page as React sees it. The picture goes there and back. */
export function Messages() {
  return (
    <>
      <Windows
        ref={[
          shows(at("1c"), 1),
          shows(at("2a"), 2),
          shows(at("3a"), 1),
          shows(at("3b"), 0),
        ]}
      >
        <Pane>
          <MessageApp />
        </Pane>
        <Pane>
          <KeyFix />
        </Pane>
        <Pane>
          <SameChat />
        </Pane>
      </Windows>
      <Hand />
    </>
  );
}
