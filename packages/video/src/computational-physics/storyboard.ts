import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/computational-physics/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 67.4,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "The obvious loop" },
        "1b": { at: 8.1, title: "It swings out" },
        "1c": { at: 14.1, title: "You stop it" },
        "1d": { at: 20.3, title: "A smaller step" },
        "2a": { at: 32.6, title: "Leapfrog" },
      },
      ends: 39.75,
    },
    {
      moments: { "3": { at: 39.9, title: "Halley's Comet" } },
      ends: 44.75,
    },
    {
      moments: {
        "4a": { at: 44.9, title: "No error" },
        "4b": { at: 48, title: "Check the energy" },
      },
      ends: 52.35,
    },
    {
      moments: {
        "5a": { at: 52.5, title: "The exercises" },
        "5b": { at: 56.4, title: "Three stars" },
        "5c": { at: 59.2, title: "The test" },
      },
      ends: 62,
    },
    { moments: { "6": { at: 62.1, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
