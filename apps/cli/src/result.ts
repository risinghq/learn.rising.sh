export type Test = { name: string; passed: boolean; message: string | null };

export type Result = {
  passed: boolean;
  tests: Test[];
  stdout: string;
  error: string | null;
};

export function summary(result: Result): string[] {
  const lines: string[] = [];
  const printed = result.stdout.replace(/\n+$/, "");
  if (printed) lines.push(...printed.split("\n"), "");
  for (const test of result.tests) {
    lines.push(`${test.passed ? "✓" : "✗"} ${test.name}`);
    if (!test.passed && test.message) lines.push(`    ${test.message}`);
  }
  if (result.error) lines.push(`✗ ${result.error}`);
  lines.push(result.passed ? "Solved." : "Not solved yet.");
  return lines;
}
