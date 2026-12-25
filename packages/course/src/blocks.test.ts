import { expect, test } from "bun:test";
import { blocks } from "./blocks";

const reveal = (attributes: string, body: string, label = "Result") =>
  `<details${attributes}>\n<summary>${label}</summary>\n\n${body}\n</details>`;

test("prose keeps its order around the blocks it surrounds", () => {
  const found = blocks(
    "Before.\n\n```figure\nskin\n```\n\nBetween.\n\n```jsx playground\n1 + 1\n```\n\nAfter.",
  );
  expect(found.map((block) => block.kind)).toEqual([
    "prose",
    "figure",
    "prose",
    "playground",
    "prose",
  ]);
  expect(found[1]).toEqual({ kind: "figure", name: "skin" });
});

test("a playground takes the output that directly follows it", () => {
  const code = "```jsx playground\nconsole.log(2)\n```\n\n";
  expect(blocks(`${code}\`\`\`text\n2\n\`\`\``)).toMatchObject([
    { kind: "playground", output: "2\n" },
  ]);
  const apart = blocks(`${code}It prints:\n\n\`\`\`text\n2\n\`\`\``);
  expect(apart.map((block) => block.kind)).toEqual(["playground", "prose"]);
  expect(apart[0]).not.toHaveProperty("output");
});

test("a pick takes its options out of the prose", () => {
  const found = blocks(
    `How many?\n\n1. One.\n2. Two \`x\`.\n\n${reveal(' data-answer="2"', "The answer is 2.")}`,
  );
  expect(found).toEqual([
    { kind: "prose", html: "<p>How many?</p>\n" },
    {
      kind: "pick",
      options: ["One.", "Two <code>x</code>."],
      answer: 2,
      explanation: "<p>The answer is 2.</p>\n",
    },
  ]);
});

test("a number question carries its tolerances", () => {
  const question = ' data-kind="number" data-answer="1/8" data-rel=".01"';
  expect(blocks(reveal(question, "Halve it."))).toEqual([
    {
      kind: "number",
      answer: 0.125,
      absolute: 0,
      relative: 0.01,
      reference: "<p>Halve it.</p>\n",
    },
  ]);
});

test("a written question splits its rubric from its reference", () => {
  const body = "Because.\n\n- Names the cause.\n- Gives a number.";
  expect(blocks(reveal(' data-kind="written" data-id="why"', body))).toEqual([
    {
      kind: "written",
      id: "why",
      rubric: ["Names the cause.", "Gives a number."],
      reference: "<p>Because.</p>\n",
    },
  ]);
});

test("a live block inside a list fails instead of rendering as plain code", () => {
  expect(() =>
    blocks("- Try it:\n\n  ```python playground\n  1\n  ```"),
  ).toThrow("a python playground block that is not at the top level of a step");
});

test("an answer that opens with a number and a period fails instead of rendering as a list", () => {
  expect(() => blocks("12. Each SWAP is 3 CNOTs.")).toThrow(
    '"12. Each SWAP is 3 CNOTs." is a numbered list of one item',
  );
  expect(blocks("1. Map.\n2. Run.")).toHaveLength(1);
});

test("a plain reveal stays in the prose", () => {
  const found = blocks(`Look.\n\n${reveal("", "Here.", "Why?")}\n\nOn.`);
  expect(found).toHaveLength(1);
  expect(found[0]).toMatchObject({ kind: "prose" });
});

const options = "1. One.\n2. Two.\n\n";

test.each([
  ["options", options + reveal(' data-answer="3"', "Three."), "of 2 options"],
  ["no options", reveal(' data-answer="1"', "One."), "no option list"],
  [
    "a contradiction",
    options + reveal(' data-answer="1"', "The answer is 2."),
    "names 2",
  ],
  ["no answer", options + reveal("", "One."), "needs data-answer"],
  [
    "text between its options and its result",
    `${options}Look.\n\n${reveal("", "One.")}`,
    "needs data-answer",
  ],
  [
    "no blank line",
    "<details>\n<summary>Result</summary>\n$x$\n</details>",
    "blank line",
  ],
  [
    "a word for a number",
    reveal(' data-kind="number" data-answer="many"', "Many."),
    "not a number",
  ],
  [
    "no rubric",
    reveal(' data-kind="written" data-id="why"', "Because."),
    "rubric",
  ],
  ["an unknown kind", reveal(' data-kind="essay"', "Write."), "unknown kind"],
])("a question with %s is an error", (_, text, message) => {
  expect(() => blocks(text)).toThrow(message);
});

test.each(["**Think.**", "Guess first.", "Guess before you read on."])(
  "a section that says %s needs a question after it",
  (words) => {
    const prompt = `${words} How many?\n\n`;
    const question = options + reveal(' data-answer="1"', "One.");
    const message = "asks for an answer, but no question follows it";

    expect(blocks(prompt + question)).toHaveLength(2);
    expect(() => blocks(prompt)).toThrow(message);
    expect(() => blocks(`${question}\n\n${prompt}`)).toThrow(message);
    expect(() => blocks(prompt + prompt + question)).toThrow(message);
  },
);
