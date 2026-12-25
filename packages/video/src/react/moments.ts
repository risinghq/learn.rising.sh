/** What the scenes about the two chats share. */
import { returns, vanishes } from "../kit/motion.ts";
import { at } from "./storyboard.ts";

export const DRAFT = "Dr. Ruiz forgot our meeting again, so I";

export const clicks = {
  /** The draft follows you to the other chat. */
  before: at("1b", 0.15),
  /** The box is empty. */
  after: at("3b", 1.3),
};

/** Between the clicks, while the app is out of view, Ana's chat is open again. */
const reset = at("2b");

/** On screen only while Ana's chat is open. */
export const withAna = [
  vanishes(clicks.before),
  returns(reset),
  vanishes(clicks.after),
];

/** On screen only while the boss's chat is open. */
export const withBoss = [
  vanishes(0),
  returns(clicks.before),
  vanishes(reset),
  returns(clicks.after),
];
