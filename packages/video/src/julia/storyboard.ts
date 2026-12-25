import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/julia/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 62,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "The Python version" },
        "1b": { at: 3.9, title: "The slow loop" },
        "1c": { at: 6, title: "The C version" },
        "1d": { at: 8.5, title: "Two versions" },
      },
      ends: 12.55,
    },
    {
      moments: {
        "2a": { at: 12.7, title: "Greedy" },
        "2b": { at: 18.7, title: "What they wanted" },
      },
      ends: 22.35,
    },
    {
      moments: {
        "3a": { at: 22.5, title: "Same answer, still slow" },
        "3b": { at: 31.9, title: "A list of anything" },
        "3c": { at: 37.7, title: "A list of numbers" },
      },
      ends: 39.45,
    },
    {
      moments: {
        "4a": { at: 39.6, title: "The exercises" },
        "4b": { at: 49.3, title: "The matrix" },
        "4c": { at: 54, title: "The test" },
      },
      ends: 56.5,
    },
    { moments: { "5": { at: 56.65, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
