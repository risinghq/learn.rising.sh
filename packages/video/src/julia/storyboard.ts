import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/julia/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 72,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "The pendulum" },
        "1b": { at: 6.2, title: "A little further out" },
        "2a": { at: 12.6, title: "A new kind of number" },
        "2b": { at: 17.6, title: "Its arithmetic" },
        "2c": { at: 21.7, title: "The same function" },
        "3a": { at: 28.3, title: "In Python" },
        "3b": { at: 32.2, title: "Compiled again" },
      },
      ends: 38.15,
    },
    {
      moments: {
        "4a": { at: 38.3, title: "Greedy" },
        "4b": { at: 42, title: "What they wanted" },
      },
      ends: 45.7,
    },
    {
      moments: {
        "5a": { at: 45.85, title: "A list of numbers" },
        "5b": { at: 48.9, title: "A list of anything" },
        "5c": { at: 51.8, title: "Forty times longer" },
      },
      ends: 54.45,
    },
    {
      moments: {
        "6a": { at: 54.6, title: "The exercises" },
        "6b": { at: 60.1, title: "The matrix" },
        "6c": { at: 66.2, title: "The test" },
      },
      ends: 69,
    },
    { moments: { "7": { at: 69.1, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
