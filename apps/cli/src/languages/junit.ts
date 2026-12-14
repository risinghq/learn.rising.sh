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

export type Problem = { type: string; message: string; body: string };

export type Case = {
  classname: string;
  name: string;
  problem: Problem | null;
};

/** Each `<testcase>` of a JUnit report, with its first failure or error. */
export function cases(xml: string): Case[] {
  return [...xml.matchAll(TESTCASE)].map(([, head, body = ""]) => {
    const { classname = "", name = "" } = attributes(head!);
    const found = PROBLEM.exec(body);
    if (!found) return { classname, name, problem: null };
    const { type = "", message = "" } = attributes(found[2] ?? found[5] ?? "");
    const problem = { type, message, body: unescape(found[3] ?? "") };
    return { classname, name, problem };
  });
}
