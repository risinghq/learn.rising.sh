"""Lesson Markdown to HTML: `$` math as MathML, so a page needs nothing from the network.

A `figure` block becomes an empty element `figure-<name>` marked `data-figure`. The reader loads
`figures/<name>.js` after it shows the step, and that script draws into the element. An `exercise`
block renders nothing: the syllabus turns it into a step.
"""

import html
from collections.abc import Sequence

from latex2mathml.converter import convert
from markdown_it import MarkdownIt
from markdown_it.renderer import RendererHTML
from markdown_it.token import Token
from mdit_py_plugins.dollarmath import dollarmath_plugin


def render_math(content: str, options: dict[str, bool]) -> str:
    if not options["display_mode"]:
        return convert(content)
    # A wide equation or code block scrolls sideways, which a keyboard can only do with focus.
    return convert(content, display="block").replace("<math", '<math tabindex="0"', 1)


def parser() -> MarkdownIt:
    md = MarkdownIt("commonmark").enable("table")
    md.use(dollarmath_plugin, renderer=render_math)
    fence = md.renderer.rules["fence"]

    def blocks(
        self: RendererHTML, tokens: Sequence[Token], index: int, options: object, env: object
    ) -> str:
        kind = tokens[index].info.strip()
        if kind == "figure":
            name = html.escape(tokens[index].content.strip())
            return f'<div id="figure-{name}" data-figure="{name}"></div>'
        if kind == "exercise":
            return ""
        return fence(tokens, index, options, env).replace("<pre", '<pre tabindex="0"', 1)

    md.add_render_rule("fence", blocks)
    return md


def render(text: str) -> str:
    return parser().render(text)
