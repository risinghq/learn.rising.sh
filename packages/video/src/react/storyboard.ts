import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/react/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 67.4,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "A message to Ana" },
        "1b": { at: 4.5, title: "The other chat" },
        "1c": { at: 10.7, title: "No error" },
        "2a": { at: 14.7, title: "Before the click" },
        "2b": { at: 18.2, title: "After the click" },
        "2c": { at: 22.2, title: "The same chat" },
        "3a": { at: 28.3, title: "The key" },
        "3b": { at: 34.2, title: "An empty box" },
      },
      ends: 39,
    },
    {
      moments: {
        "4a": { at: 39.1, title: "The ads tools" },
        "4b": { at: 43.2, title: "What React does" },
      },
      ends: 52.7,
    },
    {
      moments: {
        "5a": { at: 52.85, title: "The exercises" },
        "5b": { at: 55.4, title: "The cart" },
        "5c": { at: 57.4, title: "The chat" },
        "5d": { at: 59.5, title: "The test" },
      },
      ends: 62.6,
    },
    { moments: { "6": { at: 62.7, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
