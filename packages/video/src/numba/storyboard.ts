import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/numba/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 67,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "Every pair" },
        "1b": { at: 5.8, title: "Ten times the particles" },
      },
      ends: 13.65,
    },
    {
      moments: {
        "2a": { at: 13.8, title: "One word" },
        "2b": { at: 18.75, title: "Slower, then faster" },
      },
      ends: 24.45,
    },
    {
      moments: {
        "3a": { at: 24.6, title: "Where Numba comes from" },
        "3b": { at: 30.75, title: "Machine code" },
      },
      ends: 36.7,
    },
    {
      moments: {
        "4a": { at: 36.85, title: "A page of errors" },
        "4b": { at: 41.1, title: "Two kinds of answer" },
        "4c": { at: 48.95, title: "Fast and wrong" },
      },
      ends: 53.95,
    },
    {
      moments: {
        "5a": { at: 54.1, title: "The exercises" },
        "5b": { at: 60, title: "The test" },
      },
      ends: 63,
    },
    { moments: { "6": { at: 63.1, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
