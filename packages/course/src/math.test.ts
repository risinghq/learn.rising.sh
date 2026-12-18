import { expect, test } from "bun:test";
import { plain, render } from "./markdown";

test("plain flattens inline and display Typst math to Unicode text", () => {
  const text = [
    'The error is $"error" approx C Delta t^p$ and',
    "",
    "$$",
    "dot.double(x) = - x",
    "$$",
  ].join("\n");
  const flat = plain(text);
  expect(flat).toContain("error ≈ CΔt^p");
  expect(flat).toContain("ẍ = −x");
  expect(flat).not.toContain("$");
});

test("render emits MathML and rejects a broken formula", () => {
  expect(render("$x^2$")).toContain("<math");
  expect(() => render("$nonsense_word$")).toThrow("typst rejected");
});

test("a display fraction written with inline() stays a full fraction", () => {
  const html = render("$$\nE = inline(1/2) v^2\n$$");
  expect(html).toContain("<mfrac>");
  expect(html).not.toContain('displaystyle="false"');
});
