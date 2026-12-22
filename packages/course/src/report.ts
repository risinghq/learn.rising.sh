import { REPOSITORY } from "./site";

export type Problem = {
  /** The exercise or page it is about. */
  subject: string;
  page?: string;
  revision: string;
  /** The program and system it happened on. */
  setting?: string;
  /** What the check said is not right. */
  failed?: string[];
};

const FAILED_SHOWN = 5;
const LINE_LIMIT = 200;

/** GitHub refuses a very long address, so a long list or line is cut. */
function brief(line: string): string {
  const first = line.split("\n")[0]!;
  return first.length > LINE_LIMIT ? `${first.slice(0, LINE_LIMIT)}…` : first;
}

/** Opens a new issue with the facts filled in. Nothing is sent until the learner submits it. */
export function reportHref(problem: Problem): string {
  const lines = [
    "What went wrong, and what did you expect?",
    "",
    "",
    "",
    "---",
    `- ${problem.page ?? problem.subject}`,
    `- Course revision ${problem.revision}`,
  ];
  if (problem.setting) lines.push(`- ${problem.setting}`);
  for (const line of (problem.failed ?? []).slice(0, FAILED_SHOWN))
    lines.push(`- Not passing: ${brief(line)}`);
  const title = encodeURIComponent(`Problem in ${problem.subject}`);
  const body = encodeURIComponent(lines.join("\n"));
  return `${REPOSITORY}/issues/new?title=${title}&body=${body}`;
}
