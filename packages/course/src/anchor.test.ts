import { expect, test } from "bun:test";
import { anchorAt, locate } from "./anchor";

const text =
  "The error grows. Then the error shrinks. Finally the error vanishes.";

test("a repeated phrase is found at the occurrence that was selected", () => {
  for (const nth of [0, 1, 2]) {
    let start = -1;
    for (let i = 0; i <= nth; i++) start = text.indexOf("error", start + 1);
    const anchor = anchorAt(text, start, start + 5);
    expect(locate(text, anchor)).toBe(start);
  }
});

test("the anchor survives an edit elsewhere in the lesson", () => {
  const start = text.lastIndexOf("error");
  const anchor = anchorAt(text, start, start + 5);
  const edited = "A new opening. " + text;
  expect(locate(edited, anchor)).toBe(edited.lastIndexOf("error"));
});

test("a quote that no longer exists is not found", () => {
  const anchor = anchorAt(text, 4, 9);
  expect(locate("Nothing alike here.", anchor)).toBeUndefined();
});
