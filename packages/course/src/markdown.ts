import { tex } from "@mdit/plugin-tex";
import markdownIt, { type MarkdownIt } from "markdown-it";
import temml from "temml";
import { highlight } from "./highlight";
import { GIT_PLAYGROUND, PLAYGROUNDS, type PlaygroundKind } from "./playground";

function math(content: string, display: boolean): string {
  const rendered = temml.renderToString(content, {
    displayMode: display,
    throwOnError: true,
  });
  // A wide equation scrolls sideways, which a keyboard can only do with focus.
  return display ? rendered.replace("<math", '<math tabindex="0"') : rendered;
}

type Token = ReturnType<MarkdownIt["parse"]>[number];

const kinds = Object.entries(PLAYGROUNDS) as [
  PlaygroundKind,
  (typeof PLAYGROUNDS)[PlaygroundKind],
][];

function parser(): MarkdownIt {
  const md = markdownIt("commonmark").enable("table");
  md.use(tex, { render: math, allowInlineWithSpace: true });
  const file = (content: string, name: string) =>
    `<pre tabindex="0" data-file="${name}"><code>${md.utils.escapeHtml(content)}</code></pre>`;
  /** A playground's main fence renders the files that follow it, and marks their tokens
   * as joined so they render nothing themselves. */
  const playground = (tokens: Token[], index: number): string | undefined => {
    const info = tokens[index]!.info.trim();
    const found = kinds.find(([, files]) => files[0].fence === info);
    if (!found) return undefined;
    const [kind, [main, ...rest]] = found;
    const parts = [file(tokens[index]!.content, main.file)];
    let at = index + 1;
    for (const part of rest) {
      const next = tokens[at];
      if (next?.type !== "fence" || next.info.trim() !== part.fence) break;
      next.meta = { joined: true };
      parts.push(file(next.content, part.file));
      at += 1;
    }
    return `<div data-playground="${kind}">${parts.join("")}</div>\n`;
  };
  md.renderer.rules.fence = (tokens, index) => {
    const token = tokens[index]!;
    const kind = token.info.trim();
    if (kind === "figure") {
      const name = md.utils.escapeHtml(token.content.trim());
      return `<div data-figure="${name}"></div>`;
    }
    if (kind === GIT_PLAYGROUND)
      return `<div data-git>${file(token.content, "scene")}</div>\n`;
    if (kind === "exercise" || token.meta?.joined) return "";
    return playground(tokens, index) ?? highlight(token.content, kind);
  };
  return md;
}

const md = parser();

export function render(text: string): string {
  return md.render(text);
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
  const special = new Set([
    "figure",
    "exercise",
    GIT_PLAYGROUND,
    ...kinds.flatMap(([, files]) => files.map((part) => part.fence)),
  ]);
  return md
    .parse(text, {})
    .filter((token) => token.type === "fence")
    .map((token) => ({
      info: token.info.trim(),
      line: (token.map?.[0] ?? 0) + 1,
    }))
    .filter(({ info }) => !special.has(info));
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
