// Lesson Markdown to HTML. `$` math becomes MathML, so a page needs nothing from the network.
//
// A `figure` block becomes an empty element `figure-<name>` marked `data-figure`; the page loads
// `figures/<name>.js`, which draws into it. An `exercise` block renders nothing: the syllabus turns
// it into a step.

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
      return `<div id="figure-${name}" data-figure="${name}"></div>`;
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

/** The line where each `##` heading starts, counted from 0. */
export function h2Lines(text: string): number[] {
  return md
    .parse(text, {})
    .filter((token) => token.type === "heading_open" && token.tag === "h2")
    .flatMap((token) => (token.map ? [token.map[0]] : []));
}
