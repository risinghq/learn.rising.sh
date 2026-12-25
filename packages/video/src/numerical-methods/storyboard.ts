import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/numerical-methods/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 62,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "Five points" },
        "1b": { at: 9.2, title: "Eleven points" },
        "1c": { at: 14.6, title: "Twenty-one points" },
      },
      ends: 20.45,
    },
    {
      moments: {
        "2a": { at: 20.6, title: "Runge's paper" },
        "2b": { at: 24.4, title: "His example" },
      },
      ends: 27.4,
    },
    {
      moments: {
        "3a": { at: 27.55, title: "No bug" },
        "3b": { at: 30.1, title: "Equal spacing" },
        "3c": { at: 33.9, title: "More points near the ends" },
      },
      ends: 39.3,
    },
    {
      moments: { "4": { at: 39.45, title: "A library" } },
      ends: 45.6,
    },
    {
      moments: {
        "5a": { at: 45.75, title: "The exercises" },
        "5b": { at: 54.2, title: "The test" },
      },
      ends: 57.1,
    },
    { moments: { "6": { at: 57.2, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
