import { readJson, write } from "./preferences";

export type Saved = { text: string; ticks: number[]; at: number };

export const ANSWERS = "rising-answers:";

function saved(value: unknown): Saved | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { text, ticks, at } = value as Record<string, unknown>;
  if (typeof text !== "string" || typeof at !== "number") return undefined;
  const marks = Array.isArray(ticks)
    ? ticks.filter((tick): tick is number => typeof tick === "number")
    : [];
  return { text, ticks: marks, at };
}

/** Written answers for one course, keyed `lesson/question`. They stay on this device. */
export function readAnswers(slug: string): Record<string, Saved> {
  const stored = readJson(ANSWERS + slug);
  if (typeof stored !== "object" || stored === null) return {};
  const found: Record<string, Saved> = {};
  for (const [key, value] of Object.entries(stored)) {
    const parsed = saved(value);
    if (parsed) found[key] = parsed;
  }
  return found;
}

export function saveAnswer(slug: string, key: string, answer: Saved): void {
  write(
    ANSWERS + slug,
    JSON.stringify(Object.assign({}, readAnswers(slug), { [key]: answer })),
  );
}

export function removeAnswer(slug: string, key: string): void {
  const { [key]: _gone, ...rest } = readAnswers(slug);
  write(ANSWERS + slug, Object.keys(rest).length ? JSON.stringify(rest) : null);
}
