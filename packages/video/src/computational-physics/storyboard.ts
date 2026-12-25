import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/computational-physics/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 61.6,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "The obvious loop" },
        "1b": { at: 8.1, title: "It swings out" },
        "1c": { at: 14.6, title: "Seven times the energy" },
        "1d": { at: 18.4, title: "A smaller step" },
        "2a": { at: 27.2, title: "Leapfrog" },
      },
      ends: 32.35,
    },
    {
      moments: { "3": { at: 32.5, title: "Halley's Comet" } },
      ends: 37.05,
    },
    {
      moments: {
        "4a": { at: 37.2, title: "No error" },
        "4b": { at: 41.9, title: "You have to notice" },
      },
      ends: 45.8,
    },
    {
      moments: {
        "5a": { at: 45.95, title: "The exercises" },
        "5b": { at: 50.8, title: "Three stars" },
        "5c": { at: 53.4, title: "The test" },
      },
      ends: 55.85,
    },
    { moments: { "6": { at: 55.95, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
