import { expect, test } from "bun:test";
import { summary } from "./summary";

const opening = (html: string) =>
  summary([{ title: "Opening", blocks: [{ kind: "prose", html }] }]);

test("the summary stops at the end of a sentence", () => {
  const whole = "A state holds every amplitude of the register. ".repeat(3);
  const found = opening(`<p>${whole}${"And then more follows ".repeat(5)}</p>`);
  expect(found).toBe(whole.trim());
});

test("a paragraph with an equation is skipped", () => {
  expect(
    opening("<p>Here <math>x</math> is odd.</p><p>Plain words explain it.</p>"),
  ).toBe("Plain words explain it.");
});
