import { tex } from "@mdit/plugin-tex";
import markdownIt, { type MarkdownIt } from "markdown-it";
import temml from "temml";
import { highlight } from "./highlight";

function math(content: string, display: boolean): string {
  const rendered = temml.renderToString(content, {
    displayMode: display,
    throwOnError: true,
  });
  // A wide equation scrolls sideways, which a keyboard can only do with focus.
  return display ? rendered.replace("<math", '<math tabindex="0"') : rendered;
}

/** A playground's files, by fence: the component, then an optional stylesheet that
 * directly follows it. */
export const PLAYGROUND = [
  { fence: "jsx playground", file: "App.jsx" },
  { fence: "css playground", file: "styles.css" },
] as const;

function parser(): MarkdownIt {
  const md = markdownIt("commonmark").enable("table");
  md.use(tex, { render: math, allowInlineWithSpace: true });
  const file = (content: string, name: string) =>
    `<pre tabindex="0" data-file="${name}"><code>${md.utils.escapeHtml(content)}</code></pre>`;
  md.renderer.rules.fence = (tokens, index) => {
    const token = tokens[index]!;
    const kind = token.info.trim();
    if (kind === "figure") {
      const name = md.utils.escapeHtml(token.content.trim());
      return `<div data-figure="${name}"></div>`;
    }
    if (kind === "exercise") return "";
    const [component, style] = PLAYGROUND;
    if (kind === component.fence) {
      const next = tokens[index + 1];
      const css =
        next?.type === "fence" && next.info.trim() === style.fence
          ? file(next.content, style.file)
          : "";
      return `<div data-playground>${file(token.content, component.file)}${css}</div>\n`;
    }
    if (kind === style.fence) {
      const previous = tokens[index - 1];
      if (
        previous?.type === "fence" &&
        previous.info.trim() === component.fence
      )
        return "";
    }
    return highlight(token.content, kind);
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
    ...PLAYGROUND.map((p) => p.fence),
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
