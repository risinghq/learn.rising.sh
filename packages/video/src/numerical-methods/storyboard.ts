import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/numerical-methods/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 62.8,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "Five points" },
        "1b": { at: 9.2, title: "Eleven points" },
        "1c": { at: 14.6, title: "Twenty-one points" },
      },
      ends: 20.65,
    },
    {
      moments: {
        "2a": { at: 20.8, title: "Runge's paper" },
        "2b": { at: 24.6, title: "His example" },
      },
      ends: 27.65,
    },
    {
      moments: {
        "3a": { at: 27.8, title: "No bug" },
        "3b": { at: 31.3, title: "Equal spacing" },
        "3c": { at: 35, title: "More points near the ends" },
      },
      ends: 40.75,
    },
    {
      moments: { "4": { at: 40.9, title: "A library" } },
      ends: 47.15,
    },
    {
      moments: {
        "5a": { at: 47.3, title: "The exercises" },
        "5b": { at: 54.5, title: "The test" },
      },
      ends: 57.35,
    },
    { moments: { "6": { at: 57.5, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
