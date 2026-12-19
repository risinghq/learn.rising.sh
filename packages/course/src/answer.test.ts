import { expect, test } from "bun:test";
import { isCloseTo, parseNumber } from "./answer";

test("reads plain, comma, exponent and fraction forms", () => {
  expect(parseNumber(" 9 ")).toBe(9);
  expect(parseNumber("3,5")).toBe(3.5);
  expect(parseNumber("1e-3")).toBe(0.001);
  expect(parseNumber("1/4")).toBe(0.25);
  expect(parseNumber("nine")).toBeUndefined();
  expect(parseNumber("")).toBeUndefined();
});

test("an exact answer allows no slack", () => {
  expect(isCloseTo("9", 9, {})).toBe(true);
  expect(isCloseTo("8", 9, {})).toBe(false);
  expect(isCloseTo("x", 9, {})).toBe(false);
});

test("a relative tolerance scales with the answer", () => {
  expect(isCloseTo("102", 100, { relative: 0.05 })).toBe(true);
  expect(isCloseTo("106", 100, { relative: 0.05 })).toBe(false);
  expect(isCloseTo("0.0001", 0, { absolute: 0.001 })).toBe(true);
});
