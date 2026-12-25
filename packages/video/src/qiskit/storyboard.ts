import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/qiskit/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 63.8,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "The first program" },
        "1b": { at: 3, title: "Flip the second one" },
        "1c": { at: 8, title: "The answer" },
        "1d": { at: 13.1, title: "The first qubit is on the right" },
        "1e": { at: 18.4, title: "Carrying it on" },
      },
      ends: 23.25,
    },
    {
      moments: {
        "2a": { at: 23.4, title: "A computer for anybody" },
        "2b": { at: 31, title: "In Python" },
      },
      ends: 34.45,
    },
    {
      moments: {
        "3a": { at: 34.6, title: "On your laptop" },
        "3b": { at: 40.7, title: "What the chip has" },
        "3c": { at: 45, title: "Rewritten to fit" },
      },
      ends: 47.55,
    },
    {
      moments: {
        "4a": { at: 47.7, title: "The exercises" },
        "4b": { at: 52.4, title: "The test" },
        "4c": { at: 55.4, title: "A real quantum computer" },
      },
      ends: 58.6,
    },
    { moments: { "5": { at: 58.75, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
