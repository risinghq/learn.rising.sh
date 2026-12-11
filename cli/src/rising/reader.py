"""Render a course's lessons as web pages, and serve them on the learner's machine.

A lesson is `lessons/*.md` in the course folder: Markdown with `$` math, which becomes MathML,
so a page needs nothing from the network. A `figure` code block names a script in `figures/`
that draws into the element `figure-<name>`. `Pages` renders; `rising.site` writes the same
pages as files for the public copy.
"""

import html
from collections.abc import Sequence
from dataclasses import dataclass
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from latex2mathml.converter import convert
from markdown_it import MarkdownIt
from markdown_it.renderer import RendererHTML
from markdown_it.token import Token
from mdit_py_plugins.dollarmath import dollarmath_plugin

PORT = 8137
STYLE = """
:root{color-scheme:light dark;--euler:#b83d0c;--leapfrog:#0b7285}
@media (prefers-color-scheme:dark){:root{--euler:#ff922b;--leapfrog:#3bc9db}}
body{max-width:44rem;margin:0 auto;padding:2rem 1rem 6rem;font:1.05rem/1.65 system-ui,sans-serif}
h1,h2,h3{line-height:1.25} h2{margin-top:2.5rem}
pre{padding:.8rem 1rem;overflow-x:auto;border-radius:.4rem;background:#8881}
code{font:.9em ui-monospace,monospace}
math[display=block]{margin:1rem 0;overflow-x:auto}
details{margin:1rem 0;padding:.6rem 1rem;border:1px solid #8885;border-radius:.4rem}
summary{cursor:pointer;font-weight:600}
nav{display:flex;justify-content:space-between;gap:1rem;font-size:.95rem}
aside{margin:1rem 0;padding:.6rem 1rem;border-left:4px solid #8886;background:#8881;font-size:.95rem}
input[type=range]{width:100%}
.plots{display:flex;flex-wrap:wrap;gap:1rem}
.plots figure{flex:1 1 17rem;margin:0;font-size:.9rem}
.plots svg{width:100%;height:19rem;border:1px solid #8885;border-radius:.4rem}
svg *{fill:none;stroke-width:1.5px;vector-effect:non-scaling-stroke}
.axis{stroke:#8885} .exact{stroke:#888;stroke-dasharray:5 4}
path.euler{stroke:var(--euler)} path.leapfrog{stroke:var(--leapfrog)}
b.euler{color:var(--euler)} b.leapfrog{color:var(--leapfrog)}
"""


def render_math(content: str, options: dict[str, bool]) -> str:
    if not options["display_mode"]:
        return convert(content)
    # A wide equation or code block scrolls sideways, which a keyboard can only do with focus.
    return convert(content, display="block").replace("<math", '<math tabindex="0"', 1)


def markdown(base: str) -> MarkdownIt:
    parser = MarkdownIt("commonmark").enable("table")
    parser.use(dollarmath_plugin, renderer=render_math)
    fence = parser.renderer.rules["fence"]

    def figure(
        self: RendererHTML, tokens: Sequence[Token], index: int, options: object, env: object
    ) -> str:
        if tokens[index].info.strip() != "figure":
            return fence(tokens, index, options, env).replace("<pre", '<pre tabindex="0"', 1)
        name = html.escape(tokens[index].content.strip())
        return f'<div id="figure-{name}"></div><script src="{base}figures/{name}.js"></script>'

    parser.add_render_rule("fence", figure)
    return parser


def title_of(lesson: Path) -> str:
    return lesson.read_text(encoding="utf-8").splitlines()[0].lstrip("# ").strip()


def page(title: str, body: str, lang: str, head: str = "") -> str:
    return (
        f'<!doctype html><html lang="{lang}"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f"{head}<title>{html.escape(title)}</title><style>{STYLE}</style><main>{body}</main></html>"
    )


@dataclass(frozen=True)
class Pages:
    """The pages of one course. Links start at `base`: "/" on the learner's machine,
    "/<course>/" on the public copy. `head` and `banner` are HTML added to every page."""

    course: Path
    title: str
    lang: str
    base: str = "/"
    head: str = ""
    banner: str = ""

    @property
    def lessons(self) -> list[Path]:
        return sorted((self.course / "lessons").glob("*.md"))

    @property
    def figures(self) -> list[Path]:
        return sorted((self.course / "figures").glob("*.js"))

    def index(self) -> str:
        items = "".join(
            f'<li><a href="{self.base}{lesson.stem}">{html.escape(title_of(lesson))}</a></li>'
            for lesson in self.lessons
        )
        body = f"{self.banner}<h1>{html.escape(self.title)}</h1><ol>{items}</ol>"
        return page(self.title, body, self.lang, self.head)

    def lesson(self, stem: str) -> str:
        lessons = self.lessons
        at = [lesson.stem for lesson in lessons].index(stem)
        links = [f'<a href="{self.base}">{html.escape(self.title)}</a>']
        if at + 1 < len(lessons):
            after = lessons[at + 1]
            links.append(f'<a href="{self.base}{after.stem}">{html.escape(title_of(after))} →</a>')
        nav = f"<nav>{''.join(links)}</nav>"
        text = lessons[at].read_text(encoding="utf-8")
        body = self.banner + nav + markdown(self.base).render(text) + nav
        return page(title_of(lessons[at]), body, self.lang, self.head)


class Handler(BaseHTTPRequestHandler):
    def __init__(self, *args: object, pages: Pages) -> None:
        self.pages = pages
        super().__init__(*args)

    def do_GET(self) -> None:
        # Only names found by listing the course's folders are served, so a path
        # can never reach outside them.
        path = self.path.partition("?")[0].lstrip("/")
        figures = {f"figures/{f.name}": f for f in self.pages.figures}
        if not path:
            self.reply("text/html", self.pages.index())
        elif path in [lesson.stem for lesson in self.pages.lessons]:
            self.reply("text/html", self.pages.lesson(path))
        elif path in figures:
            self.reply("text/javascript", figures[path].read_text(encoding="utf-8"))
        else:
            self.send_error(404)

    def reply(self, kind: str, text: str) -> None:
        data = text.encode()
        self.send_response(200)
        self.send_header("Content-Type", f"{kind}; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format: str, *args: object) -> None:
        pass


def server(course: Path, title: str, lang: str, port: int | None) -> ThreadingHTTPServer:
    """A server on this machine only. Without a port, PORT if it is free."""
    handler = partial(Handler, pages=Pages(course, title, lang))
    if port is not None:
        return ThreadingHTTPServer(("127.0.0.1", port), handler)
    try:
        return ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    except OSError:
        return ThreadingHTTPServer(("127.0.0.1", 0), handler)
