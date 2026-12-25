import { parseNumber } from "./answer";
import { scene } from "./git";
import { parse, renderTokens, type Token } from "./markdown";
import {
  GIT_PLAYGROUND,
  PLAYGROUNDS,
  playgroundOf,
  type PlaygroundKind,
} from "./playground";

/** A lesson's text cut where something interactive starts. Every HTML field is trusted
 * compiler output. */
export type Block =
  | { kind: "prose"; html: string }
  | {
      kind: "playground";
      runs: PlaygroundKind;
      files: Record<string, string>;
      /** The `text` fence that directly follows: the output the lesson claims. */
      output?: string;
    }
  | { kind: "git"; scene: string }
  | {
      kind: "figure";
      name: string;
      /** Its first picture as HTML. Older revisions lack it. */
      still?: string;
    }
  | { kind: "pick"; options: string[]; answer: number; explanation: string }
  | {
      kind: "number";
      answer: number;
      absolute: number;
      relative: number;
      reference: string;
    }
  | { kind: "written"; id: string; rubric: string[]; reference: string };

type Piece = { block: Block; used: number };

const fenceAt = (tokens: Token[], at: number) =>
  tokens[at]?.type === "fence" ? tokens[at].info.trim() : undefined;

function playground(tokens: Token[], at: number): Piece | undefined {
  const runs = playgroundOf(fenceAt(tokens, at));
  if (!runs) return undefined;
  const files: Record<string, string> = {};
  let next = at;
  for (const { fence, file } of PLAYGROUNDS[runs]) {
    if (fenceAt(tokens, next) !== fence) break;
    files[file] = tokens[next]!.content;
    next += 1;
  }
  const claims = fenceAt(tokens, next) === "text";
  const output = claims ? { output: tokens[next]!.content } : {};
  return {
    block: { kind: "playground", runs, files, ...output },
    used: next - at + (claims ? 1 : 0),
  };
}

function live(tokens: Token[], at: number): Piece | undefined {
  const { content } = tokens[at]!;
  switch (fenceAt(tokens, at)) {
    case "figure":
      return { block: { kind: "figure", name: content.trim() }, used: 1 };
    case GIT_PLAYGROUND:
      scene(content);
      return { block: { kind: "git", scene: content }, used: 1 };
    default:
      return playground(tokens, at);
  }
}

/** The index after the token that closes the one at `at`. */
function after(tokens: Token[], at: number): number {
  const open = tokens[at]!;
  if (open.nesting !== 1) return at + 1;
  const close = tokens.findIndex(
    (token, index) =>
      index > at && token.nesting === -1 && token.level === open.level,
  );
  return close + 1;
}

/** The HTML inside each item of the list that starts at `at`. */
function items(tokens: Token[], at: number): string[] {
  const list = tokens.slice(at + 1, after(tokens, at) - 1);
  return list.flatMap((token, index) =>
    token.type === "list_item_open" && token.level === tokens[at]!.level + 1
      ? [renderTokens(list.slice(index + 1, after(list, index) - 1)).trim()]
      : [],
  );
}

const isTag = (token: Token, tag: string) =>
  token.type === "html_block" && token.content.startsWith(tag);

const DETAILS = /^<details([^>]*)>\s*<summary>([^<]*)<\/summary>\s*$/;
/** The words that ask the reader for an answer before they read on. */
const PROMPT = /^\*\*Think\.\*\*|\bGuess (?:first|before)\b/;
const ORDINALS = ["first", "second", "third", "fourth", "fifth"];

/** The paragraph among these tokens that asks the reader for an answer. */
const promptIn = (tokens: Token[]) =>
  tokens.find((token) => token.type === "inline" && PROMPT.test(token.content))
    ?.content;

function refuseUnanswered(prompt: string | undefined): void {
  if (prompt)
    throw new Error(
      `"${prompt.split("\n")[0]}" asks for an answer, but no question follows it`,
    );
}

/** The option an explanation names in its first words, when it names one. */
function stated(tokens: Token[]): number | undefined {
  const lead = tokens.find((token) => token.type === "inline")?.content ?? "";
  const digit = /^(?:The answer is|Option) (\d)\b/.exec(lead)?.[1];
  if (digit) return Number(digit);
  const word = /^The (\w+)[.:]/.exec(lead)?.[1] ?? "";
  return ORDINALS.includes(word) ? ORDINALS.indexOf(word) + 1 : undefined;
}

function pick(answer: number, options: string[], body: Token[]): Block {
  if (!options.length) throw new Error("no option list directly before it");
  if (!options[answer - 1])
    throw new Error(`answer ${answer} of ${options.length} options`);
  const named = stated(body);
  if (named !== undefined && named !== answer)
    throw new Error(`answer ${answer}, but its explanation names ${named}`);
  return { kind: "pick", options, answer, explanation: renderTokens(body) };
}

function written(id: string, body: Token[]): Block {
  const at = body.findIndex((token) => token.type === "bullet_list_open");
  if (!id) throw new Error("a written question needs data-id");
  if (at < 0) throw new Error("a written question needs a rubric list");
  const rest = [...body.slice(0, at), ...body.slice(after(body, at))];
  return {
    kind: "written",
    id,
    rubric: items(body, at),
    reference: renderTokens(rest),
  };
}

/** The question a `<details>` holds, or nothing for a plain reveal. */
function question(
  tag: string,
  options: string[],
  body: Token[],
): Block | undefined {
  const [, attributes = "", label] = DETAILS.exec(tag) ?? [];
  const data = Object.fromEntries(
    [...attributes.matchAll(/\sdata-(\w+)="([^"]*)"/g)].map((match) => [
      match[1]!,
      match[2]!,
    ]),
  );
  const number = (name: string) => {
    const value = parseNumber(data[name] ?? "0");
    if (value === undefined) throw new Error(`data-${name} is not a number`);
    return value;
  };
  switch (data.kind) {
    case "number":
      if (!data.answer) throw new Error("a number question needs data-answer");
      return {
        kind: "number",
        answer: number("answer"),
        absolute: number("abs"),
        relative: number("rel"),
        reference: renderTokens(body),
      };
    case "written":
      return written(data.id ?? "", body);
    case undefined:
      if (data.answer) return pick(number("answer"), options, body);
      if (label === "Result" || label === "Answer")
        throw new Error(
          `"${label}" is for a question, which needs data-answer`,
        );
      return undefined;
    default:
      throw new Error(`unknown kind of question: ${data.kind}`);
  }
}

/** Cuts a lesson's Markdown into blocks. A malformed question is an error that quotes its tag. */
export function blocks(text: string): Block[] {
  const tokens = parse(text);
  const found: Block[] = [];
  let start = 0;
  let list: number | undefined;
  let prompt: string | undefined;
  let at = 0;
  const flush = (end: number) => {
    const html = renderTokens(tokens.slice(start, end));
    if (html.trim()) found.push({ kind: "prose", html });
  };
  while (at < tokens.length) {
    const token = tokens[at]!;
    const piece = live(tokens, at);
    if (piece) {
      flush(at);
      found.push(piece.block);
      at += piece.used;
      start = at;
      list = undefined;
      continue;
    }
    if (!isTag(token, "<details")) {
      const next = after(tokens, at);
      const asked = promptIn(tokens.slice(at, next));
      if (asked) {
        refuseUnanswered(prompt);
        prompt = asked;
      }
      list = token.type === "ordered_list_open" ? at : undefined;
      at = next;
      continue;
    }
    const tag = token.content.trim();
    const end = tokens.findIndex(
      (other, index) => index > at && isTag(other, "</details>"),
    );
    try {
      if (!DETAILS.test(tag))
        throw new Error("needs a one-line <summary> and then a blank line");
      if (end < 0) throw new Error("no </details> on its own line");
      const body = tokens.slice(at + 1, end);
      if (body.some((_, index) => live(body, index)))
        throw new Error("a playground or figure inside a reveal");
      const options = list === undefined ? [] : items(tokens, list);
      const block = question(tag, options, body);
      if (block) {
        flush(block.kind === "pick" ? list! : at);
        found.push(block);
        prompt = undefined;
        start = end + 1;
      }
    } catch (error) {
      throw new Error(`${tag}\n    ${(error as Error).message}`, {
        cause: error,
      });
    }
    list = undefined;
    at = end + 1;
  }
  refuseUnanswered(prompt);
  flush(tokens.length);
  return found;
}
