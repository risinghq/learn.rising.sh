import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/numba/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 64.2,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "Every pair" },
        "1b": { at: 5.8, title: "Ten times the particles" },
      },
      ends: 13.3,
    },
    {
      moments: {
        "2a": { at: 13.45, title: "One word" },
        "2b": { at: 18.3, title: "Slower, then faster" },
      },
      ends: 24.25,
    },
    {
      moments: {
        "3a": { at: 24.4, title: "Where Numba comes from" },
        "3b": { at: 30.1, title: "Machine code" },
      },
      ends: 35.55,
    },
    {
      moments: {
        "4a": { at: 35.7, title: "Two kinds of answer" },
        "4b": { at: 41.7, title: "A page of errors" },
        "4c": { at: 45.1, title: "Fast and wrong" },
      },
      ends: 49.75,
    },
    {
      moments: {
        "5a": { at: 49.9, title: "The exercises" },
        "5b": { at: 55.2, title: "The test" },
      },
      ends: 59.15,
    },
    { moments: { "6": { at: 59.3, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
