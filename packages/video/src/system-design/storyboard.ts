import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/system-design/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 64.1,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "Most days" },
        "1b": { at: 7.7, title: "Everybody wants one link" },
        "1c": { at: 14.5, title: "More cache" },
        "1d": { at: 19.7, title: "Still the same one" },
      },
      ends: 24.6,
    },
    {
      moments: {
        "2a": { at: 24.75, title: "Instagram slows down" },
        "2b": { at: 28.5, title: "A new photo" },
      },
      ends: 32.3,
    },
    {
      moments: {
        "3a": { at: 32.45, title: "Every box" },
        "3b": { at: 40, title: "The boxes you need" },
        "3c": { at: 42.4, title: "Small sums" },
      },
      ends: 50.1,
    },
    {
      moments: {
        "4a": { at: 50.25, title: "The exercises" },
        "4b": { at: 54.5, title: "Your reasons" },
        "4c": { at: 56.6, title: "The check" },
      },
      ends: 59,
    },
    { moments: { "5": { at: 59.15, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
