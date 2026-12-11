"""Lesson Markdown to HTML: `$` math as MathML, so a page needs nothing from the network.

A `figure` block names a script in `figures/` that draws into the element `figure-<name>`. An
`exercise` block renders nothing: the syllabus turns it into a step.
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


def parser(base: str) -> MarkdownIt:
    """A parser whose figure scripts load from `base`."""
    md = MarkdownIt("commonmark").enable("table")
    md.use(dollarmath_plugin, renderer=render_math)
    fence = md.renderer.rules["fence"]

    def blocks(
        self: RendererHTML, tokens: Sequence[Token], index: int, options: object, env: object
    ) -> str:
        kind = tokens[index].info.strip()
        if kind == "figure":
            name = html.escape(tokens[index].content.strip())
            return f'<div id="figure-{name}"></div><script src="{base}figures/{name}.js"></script>'
        if kind == "exercise":
            return ""
        return fence(tokens, index, options, env).replace("<pre", '<pre tabindex="0"', 1)

    md.add_render_rule("fence", blocks)
    return md
