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

test("a formula that would reach the page as letters fails the build", () => {
  expect(() => render("Then $$ x = 1 $$ holds.")).toThrow("opens no formula");
  expect(() => render("The $n$th term.")).toThrow("opens no formula");
  expect(() => render("$x \\ge 1$")).toThrow("is LaTeX");
  expect(render("It costs \\$5.")).toBe("<p>It costs $5.</p>\n");
});

test("an overline is drawn, and a part Typst cannot export fails the build", () => {
  expect(render("$overline(x)$")).toContain("<mo>¯</mo>");
  expect(plain("$overline(x)$")).toBe("x̄");
  expect(() => render("$cancel(x)$")).toThrow("left out part of a formula");
});

test("a display fraction written with inline() stays a full fraction", () => {
  const html = render("$$\nE = inline(1/2) v^2\n$$");
  expect(html).toContain("<mfrac>");
  expect(html).not.toContain('displaystyle="false"');
});
