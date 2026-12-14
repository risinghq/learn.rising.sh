import type { Test } from "../result";

const TEST = /^(not )?ok\b(?: \d+)?(?: - )?(.*)$/;
const PLAN = /^1\.\.\d+$/;
const BAIL = /^Bail out!\s*(.*)$/;
const NOTE = /^# ?(.*)$/;

type Parsed = { tests: Test[]; stdout: string; error: string | null };

function append(text: string | null, line: string): string {
  return text === null ? line : `${text}\n${line}`;
}

/** A `#` line after a failed test explains that test, and one after `Bail out!` explains
 * the bail-out; any other line that is not TAP is output the program printed. */
export function parse(output: string): Parsed {
  const tests: Test[] = [];
  let stdout = "";
  let error: string | null = null;
  let explains: "test" | "bail" | null = null;
  for (const line of output.split("\n")) {
    const test = TEST.exec(line);
    const bail = BAIL.exec(line);
    const note = NOTE.exec(line);
    if (test) {
      tests.push({ name: test[2]!, passed: !test[1], message: null });
      explains = test[1] ? "test" : null;
    } else if (bail) {
      error = append(error, bail[1]!);
      explains = "bail";
    } else if (note && explains === "test") {
      const last = tests.at(-1)!;
      last.message = append(last.message, note[1]!);
    } else if (note && explains === "bail") {
      error = append(error, note[1]!);
    } else if (!PLAN.test(line) && line) {
      stdout += line + "\n";
    }
  }
  return { tests, stdout, error };
}
