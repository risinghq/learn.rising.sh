import { tex } from "@mdit/plugin-tex";
import markdownIt, { type MarkdownIt } from "markdown-it";
import temml from "temml";

function math(content: string, display: boolean): string {
  const rendered = temml.renderToString(content, {
    displayMode: display,
    throwOnError: true,
  });
  // A wide equation scrolls sideways, which a keyboard can only do with focus.
  return display ? rendered.replace("<math", '<math tabindex="0"') : rendered;
}

function parser(): MarkdownIt {
  const md = markdownIt("commonmark").enable("table");
  md.use(tex, { render: math, allowInlineWithSpace: true });
  const fence = md.renderer.rules.fence!;
  md.renderer.rules.fence = (tokens, index, options, env, self) => {
    const token = tokens[index]!;
    const kind = token.info.trim();
    if (kind === "figure") {
      const name = md.utils.escapeHtml(token.content.trim());
      return `<div data-figure="${name}"></div>`;
    }
    if (kind === "exercise") return "";
    // A wide code block scrolls sideways too.
    return fence(tokens, index, options, env, self).replace(
      "<pre",
      '<pre tabindex="0"',
    );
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

/** The Markdown of each item of the top-level lists, markers removed. */
export function listItems(text: string): string[] {
  const source = text.split("\n");
  return md
    .parse(text, {})
    .filter((token) => token.type === "list_item_open" && token.level === 1)
    .flatMap((token) => (token.map ? [source.slice(...token.map)] : []))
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
