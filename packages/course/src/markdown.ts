import { tex } from "@mdit/plugin-tex";
import markdownIt, { type MarkdownIt } from "markdown-it";
import { cutFlags } from "./flags";
import { highlight } from "./highlight";
import { flatten, typst, type Formula } from "./math";
import { GIT_PLAYGROUND, PLAYGROUNDS } from "./playground";

/** Typst MathML by formula, so a build runs `typst` once for all the text it renders. */
const cache = new Map<string, string>();

const key = ({ display, source }: Formula) =>
  `${display ? "$$" : "$"}${source.trim()}`;

function math(content: string, display: boolean): string {
  const formula = { display, source: content };
  if (!cache.has(key(formula))) cache.set(key(formula), typst([formula])[0]!);
  // No tabindex: a browser makes an equation focusable itself once it overflows, and a
  // forced one gave every equation a focus ring on select and copy.
  return cache.get(key(formula))!;
}

export type Token = ReturnType<MarkdownIt["parse"]>[number];

/** Fences that `blocks` turns into something other than prose. */
const LIVE = new Set<string>([
  "figure",
  GIT_PLAYGROUND,
  ...Object.values(PLAYGROUNDS).flatMap((files) =>
    files.map((part) => part.fence),
  ),
]);

function parser(): MarkdownIt {
  const md = markdownIt("commonmark").enable("table");
  md.use(tex, { render: math, allowInlineWithSpace: true });
  // Before `text_join`, which folds an escaped `\$` into the text around it.
  md.core.ruler.before("text_join", "stray_dollar", ({ tokens }) => {
    for (const child of tokens.flatMap((token) => token.children ?? []))
      if (child.type === "text" && child.content.includes("$"))
        throw new Error(
          `a $ that opens no formula in "${child.content.trim()}": put $$ on its own line, end $...$ before a space or punctuation, or write \\$`,
        );
  });
  md.core.ruler.push("lone_number", ({ tokens }) => {
    for (const [index, { type, level }] of tokens.entries()) {
      if (type !== "ordered_list_open") continue;
      const end = tokens.findIndex(
        (other, at) =>
          at > index &&
          other.type === "ordered_list_close" &&
          other.level === level,
      );
      const inside = tokens.slice(index, end);
      const items = inside.filter(
        (token) => token.type === "list_item_open" && token.level === level + 1,
      );
      if (items.length > 1) continue;
      const text = inside.find((token) => token.type === "inline")?.content;
      throw new Error(
        `"${items[0]!.info}. ${text}" is a numbered list of one item: start the sentence with a word`,
      );
    }
  });
  md.renderer.rules.fence = (tokens, index) => {
    const { content, info } = tokens[index]!;
    const kind = info.trim();
    if (kind === "exercise") return "";
    if (LIVE.has(kind))
      throw new Error(`a ${kind} block that is not at the top level of a step`);
    return highlight(content, kind);
  };
  md.renderer.rules.code_inline = (tokens, index) => {
    const parts = cutFlags(md.utils.escapeHtml(tokens[index]!.content));
    const html = parts.map((part, i) =>
      i % 2 === 1 ? `<span data-flag>${part}</span>` : part,
    );
    return `<code>${html.join("")}</code>`;
  };
  return md;
}

const md = parser();

export const parse = (text: string): Token[] => md.parse(text, {});

export const renderTokens = (tokens: Token[]): string =>
  md.renderer.render(tokens, md.options, {});

export function render(text: string): string {
  return md.render(text);
}

/** True when the text renders nothing: it is empty or holds only `exercise` blocks. */
export function isBlank(text: string): boolean {
  return md
    .parse(text, {})
    .every(
      (token) => token.type === "fence" && token.info.trim() === "exercise",
    );
}

/** Where the delimited formula sits in the source. A line break inside it may carry list indentation. */
function locate(
  text: string,
  delimited: string,
  from: number,
): [number, number] {
  const lines = delimited
    .split("\n")
    .map((line) => line.replace(/[$()*+.?[\\\]^{|}]/g, "\\$&"));
  const pattern = new RegExp(lines.join("[ \\t>]*\\n[ \\t>]*"), "g");
  pattern.lastIndex = from;
  const found = pattern.exec(text);
  if (!found) throw new Error(`formula not found in its source: ${delimited}`);
  return [found.index, found.index + found[0].length];
}

type Found = Formula & { start: number; end: number; block: boolean };

/** Every formula of the text in order, with the span of source it occupies. */
function formulas(text: string): Found[] {
  const starts = [0];
  for (const [at, char] of [...text].entries())
    if (char === "\n") starts.push(at + 1);
  const offset = (line: number) => starts[line] ?? text.length;
  const found: Found[] = [];
  let cursor = 0;
  for (const token of md.parse(text, {})) {
    if (token.type === "math_block" && token.map) {
      const [from, to] = token.map;
      found.push({
        display: true,
        source: token.content,
        start: offset(from),
        end: offset(to),
        block: true,
      });
      cursor = offset(to);
    }
    if (token.map) cursor = Math.max(cursor, offset(token.map[0]));
    for (const child of token.children ?? []) {
      if (child.type !== "math_inline") continue;
      const [start, end] = locate(text, `$${child.content}$`, cursor);
      cursor = end;
      found.push({
        display: false,
        source: child.content,
        start,
        end,
        block: false,
      });
    }
  }
  return found;
}

/** Compiles the formulas of all the texts in one `typst` run, so each `render` finds its own cached. */
export function prime(texts: string[]): void {
  const fresh = new Map<string, Formula>();
  for (const text of texts)
    for (const formula of formulas(text))
      if (!cache.has(key(formula))) fresh.set(key(formula), formula);
  const list = [...fresh.entries()];
  const compiled = typst(list.map(([, formula]) => formula));
  for (const [at, [name]] of list.entries()) cache.set(name, compiled[at]!);
}

/** The Markdown with each formula replaced by its plain-text form, for a terminal. */
export function plain(text: string): string {
  prime([text]);
  let out = text;
  for (const found of formulas(text).toReversed()) {
    const flat = flatten(cache.get(key(found))!);
    const tail = found.block ? "\n" : "";
    out = out.slice(0, found.start) + flat + tail + out.slice(found.end);
  }
  return out;
}

/** `shows` is the body of a `text` block that directly follows, the output a lesson claims. */
export type Fence = {
  info: string;
  code: string;
  line: number;
  shows?: string;
};

/** Top-level code fences in order; `line` counts from 1. */
export function fences(text: string): Fence[] {
  const blocks = md.parse(text, {}).filter((token) => token.level === 0);
  return blocks.flatMap((token, at) => {
    if (token.type !== "fence") return [];
    const next = blocks[at + 1];
    const shows =
      next?.type === "fence" && next.info.trim() === "text"
        ? next.content
        : undefined;
    return [
      {
        info: token.info.trim(),
        code: token.content,
        line: (token.map?.[0] ?? 0) + 1,
        shows,
      },
    ];
  });
}

/** Fences that render as code blocks, at any depth, such as inside a list item. */
export function codeFences(text: string): { info: string; line: number }[] {
  return md
    .parse(text, {})
    .filter((token) => token.type === "fence")
    .map((token) => ({
      info: token.info.trim(),
      line: (token.map?.[0] ?? 0) + 1,
    }))
    .filter(({ info }) => info !== "exercise" && !LIVE.has(info));
}

/** The Markdown of each item of the top-level lists, markers removed. */
export function listItems(text: string): string[] {
  const source = text.split("\n");
  return md
    .parse(text, {})
    .filter((token) => token.type === "list_item_open" && token.level === 1)
    .flatMap(({ map }) => (map ? [source.slice(map[0], map[1])] : []))
    .map(([first = "", ...rest]) =>
      [first.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, ""), ...dedent(rest)]
        .join("\n")
        .trim(),
    );
}

function dedent(lines: string[]): string[] {
  const indents = lines
    .filter((line) => line.trim())
    .map((line) => line.length - line.trimStart().length);
  const cut = Math.min(...indents);
  return lines.map((line) => line.slice(cut));
}

/** Counted from 0. */
export function h2Lines(text: string): number[] {
  return md
    .parse(text, {})
    .filter((token) => token.type === "heading_open" && token.tag === "h2")
    .flatMap((token) => (token.map ? [token.map[0]] : []));
}
