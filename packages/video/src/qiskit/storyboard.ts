import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/qiskit/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 65.1,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "The first program" },
        "1b": { at: 3, title: "Flip the second one" },
        "1c": { at: 8.2, title: "The answer" },
        "1d": { at: 13.5, title: "The first qubit is on the right" },
        "1e": { at: 18.8, title: "Carrying it on" },
      },
      ends: 23.75,
    },
    {
      moments: {
        "2a": { at: 23.9, title: "A computer for anybody" },
        "2b": { at: 30.9, title: "In Python" },
      },
      ends: 35.05,
    },
    {
      moments: {
        "3a": { at: 35.2, title: "On your laptop" },
        "3b": { at: 37.9, title: "A real chip" },
        "3c": { at: 42.3, title: "What the chip has" },
        "3d": { at: 46.7, title: "Rewritten to fit" },
      },
      ends: 48.85,
    },
    {
      moments: {
        "4a": { at: 49, title: "The exercises" },
        "4b": { at: 53.6, title: "The test" },
        "4c": { at: 56.5, title: "A real quantum computer" },
      },
      ends: 59.55,
    },
    { moments: { "5": { at: 59.7, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
