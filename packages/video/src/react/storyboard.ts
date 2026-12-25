import { defineStoryboard } from "../storyboard.ts";

/** The scenes that courses/react/video/intro.md describes, timed to its voice. */
export const storyboard = defineStoryboard({
  seconds: 60.5,
  scenes: [
    {
      moments: {
        "1a": { at: 0, title: "The scoreboard" },
        "1b": { at: 4.3, title: "Adds one, three times" },
        "1c": { at: 8.9, title: "The click" },
        "1d": { at: 11.4, title: "No error" },
      },
      ends: 13.15,
    },
    {
      moments: {
        "2a": { at: 13.3, title: "Too complicated" },
        "2b": { at: 21.6, title: "What React does" },
      },
      ends: 27.35,
    },
    {
      moments: {
        "3a": { at: 27.5, title: "Two runs" },
        "3b": { at: 35.2, title: "The same old number" },
      },
      ends: 39.3,
    },
    {
      moments: {
        "4a": { at: 39.45, title: "The fix" },
        "4b": { at: 41.8, title: "The cart" },
        "4c": { at: 44.2, title: "The chat" },
      },
      ends: 47.95,
    },
    {
      moments: {
        "5a": { at: 48.1, title: "The exercises" },
        "5b": { at: 52.6, title: "The test" },
      },
      ends: 55.45,
    },
    { moments: { "6": { at: 55.6, title: "The end card" } } },
  ],
});

export const { at } = storyboard;
