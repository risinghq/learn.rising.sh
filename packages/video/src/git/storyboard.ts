import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/git/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 59,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "The folder" },
        "1b": { at: 5.6, title: "The copies" },
        "1c": { at: 10.2, title: "The older date" },
        "1d": { at: 13.9, title: "The question" },
      },
      ends: 15.85,
    },
    {
      moments: {
        "2a": { at: 16, title: "Git's first commit" },
        "2b": { at: 19, title: "Many branches" },
      },
      ends: 22.1,
    },
    {
      moments: {
        "3a": { at: 22.2, title: "You" },
        "3b": { at: 24.3, title: "Your co-author" },
        "3c": { at: 27.55, title: "Everyday commands" },
      },
      ends: 30.15,
    },
    {
      moments: {
        "4a": { at: 30.25, title: "The error" },
        "4b": { at: 34.95, title: "The chat" },
        "4c": { at: 36.35, title: "The answer" },
      },
      ends: 38.95,
    },
    {
      moments: {
        "5a": { at: 39.05, title: "The risky command" },
        "5b": { at: 40.3, title: "Two commits lost" },
        "5c": { at: 42.9, title: "The reflog" },
      },
      ends: 44.6,
    },
    {
      moments: {
        "6a": { at: 44.95, title: "The exercises" },
        "6b": { at: 49.3, title: "The repair" },
      },
      ends: 52.95,
    },
    { moments: { "7": { at: 53, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
