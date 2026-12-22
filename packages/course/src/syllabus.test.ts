import { afterEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { compile, compilePack } from "./compile";
import { Syllabus } from "./syllabus";

let folder = "";

function course(files: Record<string, string>): string {
  folder = mkdtempSync(join(tmpdir(), "syllabus-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
  return folder;
}

afterEach(() => rmSync(folder, { recursive: true, force: true }));

const manifest = (lessons: string[]) =>
  `title = "T"\nlanguage = "shell"\nlevel = "beginner"\n[[units]]\ntitle = "U"\nlessons = ${JSON.stringify(lessons)}\n`;

const lesson = (title: string, ...exercises: string[]) =>
  `# ${title}\n\nText.\n\n\`\`\`exercise\n${exercises.join("\n")}\n\`\`\`\n`;

const asking = (title: string) =>
  `# ${title}\n\n<details data-kind="written" data-id="why">\n<summary>Answer</summary>\n\nBecause.\n\n- Names the cause.\n\n</details>\n`;

test("units order the lessons and lessons order the exercises", () => {
  const source = course({
    "course.toml": manifest(["second", "first"]),
    "lessons/first.md": lesson("First", "b"),
    "lessons/second.md": lesson("Second", "c", "a"),
    "exercises/a/readme.md": "# A\n\nDo a.\n",
    "exercises/b/readme.md": "# B\n\nDo b.\n",
    "exercises/c/readme.md": "# C\n\nDo c.\n",
  });
  const found = new Syllabus(source);
  const built = compile(found, "rev");
  expect(built.lessons.map((item) => item.title)).toEqual(["Second", "First"]);
  const pack = compilePack(found, "rev");
  expect(pack.exercises.map((item) => [item.name, item.unit])).toEqual([
    ["c", "U"],
    ["a", "U"],
    ["b", "U"],
  ]);
});

test("an exercise follows the section that names it", () => {
  const source = course({
    "course.toml": manifest(["one"]),
    "lessons/one.md":
      "# One\n\nIntro.\n\n" +
      "## Add\n\n```exercise\nadd\n```\n\nText after the block.\n\n" +
      "## Commit\n\nText.\n\n" +
      "## Exercises\n\n```exercise\ncommit\n```\n",
    "exercises/add/readme.md": "# Do add\n\nAdd.\n",
    "exercises/commit/readme.md": "# Do commit\n\nCommit.\n",
  });
  const [built] = compile(new Syllabus(source), "rev").lessons;
  expect(built!.steps.map((step) => step.title)).toEqual([
    "One",
    "Add",
    "Do add",
    "Commit",
    "Do commit",
  ]);
});

test("a written question's id is unique in the course", () => {
  const source = course({
    "course.toml": manifest(["one", "two"]),
    "lessons/one.md": asking("One"),
    "lessons/two.md": asking("Two"),
  });
  expect(() => compile(new Syllabus(source), "rev")).toThrow(
    "two written questions share the id why, in one and two",
  );
});

test("the pack carries each task and one hint per list item", () => {
  const source = course({
    "course.toml": manifest(["one"]),
    "lessons/one.md": lesson("One", "numbered", "bare"),
    "exercises/numbered/readme.md": "# Numbered\n\nSort the list.\n",
    "exercises/numbered/hints.md":
      "# Hints\n\n1. Use `sorted`.\n2. It takes a key:\n\n   ```python\n   sorted(xs, key=len)\n   ```\n",
    "exercises/bare/hints.md": "Think about it.\n",
  });
  const [numbered, bare] = compilePack(new Syllabus(source), "rev").exercises;
  expect(numbered).toMatchObject({
    title: "Numbered",
    task: "Sort the list.",
    hints: [
      "Use `sorted`.",
      "It takes a key:\n\n```python\nsorted(xs, key=len)\n```",
    ],
  });
  expect(bare).toMatchObject({
    title: "bare",
    task: "",
    hints: ["Think about it."],
  });
});

test("a lesson outside every unit and a unit's missing lesson fail the build", () => {
  const broken = course({
    "course.toml": manifest(["listed", "gone"]),
    "lessons/listed.md": lesson("Listed"),
    "lessons/stray.md": lesson("Stray"),
  });
  expect(() => new Syllabus(broken)).toThrow(
    "lesson gone is in course.toml but not in lessons/\n" +
      "  lesson stray is in lessons/ but not in course.toml",
  );
});

test("an exercise named twice, missing or never named fails the build", () => {
  const broken = course({
    "course.toml": manifest(["one", "two"]),
    "lessons/one.md": lesson("One", "twice", "absent"),
    "lessons/two.md": lesson("Two", "twice"),
    "exercises/twice/readme.md": "# Twice\n",
    "exercises/unused/readme.md": "# Unused\n",
  });
  expect(() => new Syllabus(broken)).toThrow(
    "exercise twice is named twice in the lessons\n" +
      "  exercise absent is in the lessons but not in exercises/\n" +
      "  exercise unused is in exercises/ but not in the lessons",
  );
});

const remembering = (facts: string) =>
  course({
    "course.toml": manifest(["one"]).replace(
      "[[units]]\n",
      `[[units]]\nremember = ${facts}\n`,
    ),
    "lessons/one.md": lesson("One"),
  });

test("a unit ships the facts it asks the learner to remember", () => {
  const built = compile(new Syllabus(remembering('["`add` stages"]')), "rev");
  expect(built.units[0]!.remember).toEqual(["`add` stages"]);
  rmSync(folder, { recursive: true, force: true });
  expect(() => new Syllabus(remembering('"one fact"'))).toThrow(
    "unit 1 in course.toml: remember is a list of strings",
  );
});

test("art named in course.toml ships with the site and must exist", () => {
  const files = {
    "course.toml":
      'art = "cover"\n' +
      manifest(["one"]).replace("[[units]]\n", '[[units]]\nart = "unit"\n'),
    "lessons/one.md": lesson("One"),
    "art/cover.webp": "",
    "art/unit.webp": "",
  };
  const built = compile(new Syllabus(course(files)), "rev");
  expect([built.art, built.units[0]!.art]).toEqual(["cover", "unit"]);
  rmSync(folder, { recursive: true, force: true });
  const { "art/unit.webp": _, ...missing } = files;
  expect(
    () => new Syllabus(course({ ...missing, "art/stray.webp": "" })),
  ).toThrow(
    "art unit is in course.toml but not in art/\n" +
      "  art stray is in art/ but not in course.toml",
  );
});

const figureCourse = (body: string) => ({
  "course.toml": manifest(["one"]),
  "lessons/one.md": "# One\n\n```figure\nline\n```\n",
  "figures/line.js": `export default function mount(root) {\n${body}\n}\n`,
});

test("a figure ships its first picture, the same in every build", () => {
  const built = compile(
    new Syllabus(
      course(
        figureCourse(
          'root.innerHTML = `<svg><path d="M0 ${1 / 3}"/></svg><p>${1 / 8 + 1e-5}</p>`;',
        ),
      ),
    ),
    "rev",
  );
  expect(built.lessons[0]!.steps[0]).toMatchObject({
    blocks: [
      {
        name: "line",
        still: '<svg><path d="M0 0.3333"></path></svg><p>0.12501</p>',
      },
    ],
  });
  rmSync(folder, { recursive: true, force: true });
  const random = course(figureCourse("root.textContent = Math.random();"));
  expect(() => compile(new Syllabus(random), "rev")).toThrow(
    "figure line: the first picture must not use Math.random",
  );
  rmSync(folder, { recursive: true, force: true });
  const { "figures/line.js": _, ...missing } = figureCourse("");
  expect(() => compile(new Syllabus(course(missing)), "rev")).toThrow(
    "figure line is not in figures/",
  );
});

const playgroundCourse = (code: string) => ({
  "course.toml": manifest(["one"]).replace('"shell"', '"python"'),
  "runtime/pyproject.toml":
    '[project]\nname = "r"\ndependencies = ["numba>=0.60", "numpy"]\n',
  "lessons/one.md": `# One\n\nText.\n\n\`\`\`python playground\n${code}\n\`\`\`\n`,
});

test("a Python playground renders as one and must import only what a browser loads", () => {
  const built = compile(
    new Syllabus(course(playgroundCourse("import numpy"))),
    "rev",
  );
  expect(built.lessons[0]!.steps[0]).toMatchObject({
    blocks: [{ kind: "prose" }, { kind: "playground", runs: "python" }],
  });
  rmSync(folder, { recursive: true, force: true });
  expect(
    () =>
      new Syllabus(
        course(playgroundCourse("import numpy\nfrom numba import njit")),
      ),
  ).toThrow(
    "lessons/one.md:5 imports numba, which a browser playground cannot load; mark it `python`",
  );
});

const gitCourse = (body: string) => ({
  "course.toml": manifest(["one"]),
  "lessons/one.md": `# One\n\nText.\n\n\`\`\`git playground\n${body}\n\`\`\`\n`,
});

test("a git playground whose solution fails breaks the build at its line", () => {
  const built = compile(
    new Syllabus(
      course(
        gitCourse(
          "start: git switch -c b; git commit\nsolution: git switch main; git merge b",
        ),
      ),
    ),
    "rev",
  );
  expect(built.lessons[0]!.steps[0]).toMatchObject({
    blocks: [{ kind: "prose" }, { kind: "git" }],
  });
  rmSync(folder, { recursive: true, force: true });
  expect(
    () =>
      new Syllabus(
        course(gitCourse("start: git commit\nsolution: git merge nowhere")),
      ),
  ).toThrow(
    "lessons/one.md:5 solution: git merge nowhere: not a valid revision: nowhere",
  );
});

test("a language rising has no module for fails the build", () => {
  const broken = course({
    "course.toml": manifest(["one"]).replace('"shell"', '"cobol"'),
    "lessons/one.md": lesson("One"),
  });
  expect(() => new Syllabus(broken)).toThrow(
    "course.toml names language cobol; rising knows python, shell, julia, react",
  );
});
