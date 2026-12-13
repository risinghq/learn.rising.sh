import type { Test } from "../result";

const TESTCASE = /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
const PROBLEM =
  /<(failure|error)\b([^>]*)>([\s\S]*?)<\/\1>|<(failure|error)\b([^>]*)\/>/;
const ATTRIBUTE = /(\w+)="([^"]*)"/g;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

function unescape(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, name: string) => {
    if (name.startsWith("#x"))
      return String.fromCodePoint(Number.parseInt(name.slice(2), 16));
    if (name.startsWith("#"))
      return String.fromCodePoint(Number.parseInt(name.slice(1), 10));
    return ENTITIES[name] ?? whole;
  });
}

function attributes(text: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const [, key, value] of text.matchAll(ATTRIBUTE))
    found[key!] = unescape(value!);
  return found;
}

/** "test_one_radian_is_slower" reads "one radian is slower". */
function title(name: string): string {
  return name.replace(/^test_/, "").replaceAll("_", " ");
}

function sentence(message: string): string {
  return message.split("\n", 1)[0]!.replace(/^AssertionError: /, "");
}

/** pytest reports an import error as a testcase with no classname, the exception on its "E" lines. */
function raised(body: string): string {
  return unescape(body)
    .split("\n")
    .filter((line) => line.startsWith("E "))
    .map((line) => line.slice(2))
    .join("\n");
}

export type Report = { tests: Test[]; error: string | null };

export function report(xml: string): Report {
  const tests: Test[] = [];
  const errors: string[] = [];
  for (const [, head, body = ""] of xml.matchAll(TESTCASE)) {
    const { classname, name = "" } = attributes(head!);
    const problem = PROBLEM.exec(body);
    if (classname === "" && problem) {
      errors.push(raised(problem[3] ?? "") || name);
      continue;
    }
    const message = problem
      ? sentence(attributes(problem[2] ?? problem[5] ?? "").message ?? "")
      : null;
    tests.push({ name: title(name), passed: !problem, message });
  }
  return { tests, error: errors.length > 0 ? errors.join("\n") : null };
}
