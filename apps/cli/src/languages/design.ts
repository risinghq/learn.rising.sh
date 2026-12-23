import { copyFileSync, cpSync, existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { LANGUAGES } from "@learn/course/languages";
import { exerciseDir } from "../course";
import { Fail } from "../fail";
import type { Result } from "../result";
import type { Language } from ".";

const { source } = LANGUAGES.design;
const REFERENCE = "reference.md";
const CHECK = "Check";
const ITEM = /^\s*[-*]\s+\[([ xX])\]\s+(.+?)\s*$/;
const WRAPPED = /^\s+[^\s*-]/;

type Section = { heading: string; lines: string[] };
type Item = { text: string; ticked: boolean };

function sections(text: string): Section[] {
  const found: Section[] = [];
  for (const line of text.split("\n")) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) found.push({ heading: heading[1]!, lines: [] });
    else found.at(-1)?.lines.push(line);
  }
  return found;
}

/** A starter section holds only its `>` prompt, so any other non-blank line is the
 * learner's answer. */
function written(section: Section | undefined): boolean {
  return (section?.lines ?? []).some((line) => {
    const text = line.trim();
    return text !== "" && !text.startsWith(">");
  });
}

/** Keyed by first line, so a note the learner indents under a point leaves its key alone. */
function items(section: Section | undefined): Map<string, Item> {
  const found = new Map<string, Item>();
  let last: Item | undefined;
  for (const line of section?.lines ?? []) {
    const item = ITEM.exec(line);
    if (item) {
      last = { text: item[2]!, ticked: item[1] !== " " };
      found.set(last.text, last);
    } else if (last && WRAPPED.test(line)) last.text += ` ${line.trim()}`;
    else last = undefined;
  }
  return found;
}

function read(path: string): string {
  if (existsSync(path)) return readFileSync(path, "utf8");
  throw new Fail(`There is no ${basename(path)} in this folder.`);
}

function check(starter: string, answer: string): Result["tests"] {
  const learner = new Map(
    sections(answer).map((section) => [section.heading, section]),
  );
  const tests: Result["tests"] = [];
  for (const section of sections(starter)) {
    if (section.heading === CHECK) {
      const ticked = items(learner.get(CHECK));
      for (const [key, item] of items(section)) {
        const passed = ticked.get(key)?.ticked === true;
        tests.push({
          name: item.text,
          passed,
          message: passed
            ? null
            : "Check your design against this point, then tick it: - [x]",
        });
      }
    } else {
      const passed = written(learner.get(section.heading));
      tests.push({
        name: `${section.heading} is written`,
        passed,
        message: passed
          ? null
          : `Write your answer under ## ${section.heading}.`,
      });
    }
  }
  return tests;
}

export const design: Language = {
  create(course, name, target) {
    cpSync(exerciseDir(course, name), target, {
      recursive: true,
      filter: (path) => basename(path) !== REFERENCE,
    });
    return Promise.resolve("");
  },
  grade(course, name, target) {
    const folder = exerciseDir(course, name);
    const file = source(name);
    const tests = check(read(join(folder, file)), read(join(target, file)));
    const passed = tests.length > 0 && tests.every((test) => test.passed);
    let stdout = "";
    if (passed) {
      const copy = join(target, REFERENCE);
      if (!existsSync(copy)) copyFileSync(join(folder, REFERENCE), copy);
      stdout = `Compare your design with ${REFERENCE}, now in this folder.\n`;
    }
    return Promise.resolve({ passed, tests, stdout, error: null });
  },
  program: null,
};
