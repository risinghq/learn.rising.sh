"""Render a course's lessons as web pages, and serve them on the learner's machine.

A lesson is `lessons/*.md` in the course folder: Markdown with `$` math, which becomes MathML,
so a page needs nothing from the network. Two fenced blocks are not code. A `figure` block names
a script in `figures/` that draws into the element `figure-<name>`. An `exercise` block lists the
exercises of `course.toml` that the lesson ends with, one id per line, and becomes a card with the
command to start it. `Pages` renders; `rising.site` writes the same pages as files for the public
copy.

On the learner's machine `Pages` gets `solved`, which reads the progress `rising` keeps. The
pages then show each exercise's state and poll `status.json`, so a card turns solved when
`rising watch` passes the exercise.
"""

import html
import json
import tomllib
from collections.abc import Callable, Sequence
from dataclasses import dataclass, field
from functools import cached_property, partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from latex2mathml.converter import convert
from markdown_it import MarkdownIt
from markdown_it.renderer import RendererHTML
from markdown_it.token import Token
from mdit_py_plugins.dollarmath import dollarmath_plugin

PORT = 8137

TEXT = {
    "en": {
        "lessons": "Lessons",
        "exercises": "Exercises",
        "count": "{done} of {total} exercises solved",
        "start": "Start with the first lesson",
        "again": "Continue",
        "next": "Next: {title}",
        "finish": "You solved every exercise.",
        "todo": "To do",
        "done": "Solved",
        "run": "Start it in your terminal",
        "then": "Edit the file in your editor. This page updates when it passes.",
        "try": "Try it",
        "course": "Course",
    },
    "es": {
        "lessons": "Lecciones",
        "exercises": "Ejercicios",
        "count": "{done} de {total} ejercicios resueltos",
        "start": "Empieza por la primera lección",
        "again": "Continuar",
        "next": "Sigue: {title}",
        "finish": "Resolviste todos los ejercicios.",
        "todo": "Pendiente",
        "done": "Resuelto",
        "run": "Empiézalo en tu terminal",
        "then": "Edita el archivo en tu editor. Esta página se actualiza cuando pasa.",
        "try": "Pruébalo",
        "course": "Curso",
    },
}

STYLE = """
:root{color-scheme:light dark;--bg:#fff;--text:#1d2021;--muted:#5f6670;--line:#d9dde3;
--soft:#f4f6f8;--accent:#0b6b5c;--accent-text:#fff;--ok:#1b7a43;--ok-bg:#e3f4ea;
--euler:#b83d0c;--leapfrog:#0b7285}
@media (prefers-color-scheme:dark){:root{--bg:#14171a;--text:#e6e8ea;--muted:#9aa3ad;
--line:#2b3138;--soft:#1c2024;--accent:#4cc3ad;--accent-text:#0b1f1b;--ok:#6fd49a;--ok-bg:#16301f;
--euler:#ff922b;--leapfrog:#3bc9db}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:1.05rem/1.7 system-ui,sans-serif}
a{color:var(--accent)}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.bar{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;gap:1rem;
padding:.6rem max(1rem,calc(50% - 22rem));background:var(--bg);border-bottom:1px solid var(--line);
font-size:.95rem}
.bar a{font-weight:600;text-decoration:none}
.bar span{color:var(--muted)}
main{max-width:44rem;margin:0 auto;padding:1.5rem 1rem 6rem}
h1,h2,h3{line-height:1.25} h1{font-size:2rem} h2{margin-top:2.5rem}
p,li{max-width:70ch}
pre{padding:.8rem 1rem;overflow-x:auto;border-radius:.5rem;background:var(--soft);
border:1px solid var(--line)}
code{font:.9em ui-monospace,monospace}
:not(pre)>code{padding:.1em .3em;border-radius:.25rem;background:var(--soft)}
math[display=block]{margin:1rem 0;overflow-x:auto}
details{margin:.6rem 0;border:1px solid var(--line);border-radius:.5rem;background:var(--soft)}
summary{cursor:pointer;font-weight:600;padding:.6rem 1rem}
details ul{margin:0;padding:0 1rem .8rem 2.2rem}
aside{margin:1rem 0;padding:.6rem 1rem;border-left:4px solid var(--line);background:var(--soft);
font-size:.95rem}
.cta{display:inline-block;margin:.5rem 0 1rem;padding:.7rem 1.3rem;border-radius:.5rem;
background:var(--accent);color:var(--accent-text);font-weight:600;text-decoration:none}
.lead{color:var(--muted)}
.state{display:inline-block;padding:0 .6rem;border-radius:1rem;border:1px solid var(--line);
font-size:.8rem;white-space:nowrap;color:var(--muted)}
[data-state=done]{border-color:var(--ok);background:var(--ok-bg);color:var(--ok)}
.card{margin:1.5rem 0;padding:1rem 1.2rem;border:1px solid var(--line);border-radius:.6rem;
background:var(--soft)}
.card h3{margin:.2rem 0 .5rem;font-size:1.05rem}
.card header{display:flex;justify-content:space-between;gap:1rem;align-items:baseline}
.card .eyebrow{font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.card pre{margin:.5rem 0}
.card p{margin:.3rem 0;font-size:.95rem;color:var(--muted)}
footer{display:flex;justify-content:space-between;gap:1rem;margin-top:3rem;padding-top:1rem;
border-top:1px solid var(--line);font-size:.95rem}
.exercise-list li{display:flex;justify-content:space-between;gap:1rem;list-style:none}
.exercise-list{padding-left:0}
input[type=range]{width:100%}
.plots{display:flex;flex-wrap:wrap;gap:1rem}
.plots figure{flex:1 1 17rem;margin:0;font-size:.9rem}
.plots svg{width:100%;height:19rem;border:1px solid var(--line);border-radius:.4rem}
svg *{fill:none;stroke-width:1.5px;vector-effect:non-scaling-stroke}
.axis{stroke:#8885} .exact{stroke:#888;stroke-dasharray:5 4}
path.euler{stroke:var(--euler)} path.leapfrog{stroke:var(--leapfrog)}
b.euler{color:var(--euler)} b.leapfrog{color:var(--leapfrog)}
"""

# Polls the learner's progress and updates every state label and the count.
# `labels` is defined before it by `Pages.live`.
LIVE = """
async function refresh() {
  try {
    const status = await (await fetch("/status.json", {cache: "no-store"})).json();
    const solved = new Set(status.solved);
    for (const node of document.querySelectorAll("[data-ex]")) {
      const done = solved.has(node.dataset.ex);
      const state = node.querySelector(".state") || node;
      state.dataset.state = done ? "done" : "todo";
      state.textContent = done ? labels.done : labels.todo;
    }
    for (const node of document.querySelectorAll("[data-module]")) {
      const names = node.dataset.module.split(" ");
      node.querySelector(".tally").textContent = names.filter((name) => solved.has(name)).length + "/" + names.length;
    }
    const count = document.getElementById("count");
    if (count) count.textContent = labels.count.replace("{done}", status.solved.length);
  } catch {}
}
setInterval(refresh, 2000);
"""


def render_math(content: str, options: dict[str, bool]) -> str:
    if not options["display_mode"]:
        return convert(content)
    # A wide equation or code block scrolls sideways, which a keyboard can only do with focus.
    return convert(content, display="block").replace("<math", '<math tabindex="0"', 1)


def markdown(base: str, card: Callable[[str], str]) -> MarkdownIt:
    parser = MarkdownIt("commonmark").enable("table")
    parser.use(dollarmath_plugin, renderer=render_math)
    fence = parser.renderer.rules["fence"]

    def blocks(
        self: RendererHTML, tokens: Sequence[Token], index: int, options: object, env: object
    ) -> str:
        kind = tokens[index].info.strip()
        if kind == "figure":
            name = html.escape(tokens[index].content.strip())
            return f'<div id="figure-{name}"></div><script src="{base}figures/{name}.js"></script>'
        if kind == "exercise":
            return "".join(card(wanted) for wanted in tokens[index].content.split())
        return fence(tokens, index, options, env).replace("<pre", '<pre tabindex="0"', 1)

    parser.add_render_rule("fence", blocks)
    return parser


def title_of(lesson: Path) -> str:
    return lesson.read_text(encoding="utf-8").splitlines()[0].lstrip("# ").strip()


def short(name: str) -> str:
    """The id a learner types: "1.3" or "03"."""
    return name.split("-", 1)[0]


def page(title: str, body: str, lang: str, head: str = "") -> str:
    return (
        f'<!doctype html><html lang="{lang}"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f"{head}<title>{html.escape(title)}</title><style>{STYLE}</style>{body}</html>"
    )


@dataclass(frozen=True)
class Pages:
    """The pages of one course. Links start at `base`: "/" on the learner's machine,
    "/<course>/" on the public copy. `head` and `banner` are HTML added to every page.
    `solved` names the exercises the learner has solved, and is None on the public copy."""

    course: Path
    title: str
    lang: str
    base: str = "/"
    head: str = ""
    banner: str = ""
    solved: Callable[[], set[str]] | None = field(default=None, compare=False)

    def text(self, key: str, **values: object) -> str:
        return TEXT[self.lang][key].format(**values)

    @property
    def lessons(self) -> list[Path]:
        return sorted((self.course / "lessons").glob("*.md"))

    @property
    def figures(self) -> list[Path]:
        return sorted((self.course / "figures").glob("*.js"))

    @cached_property
    def modules(self) -> list[tuple[str, list[str]]]:
        data = tomllib.loads((self.course / "course.toml").read_text(encoding="utf-8"))
        return [(module["title"], module["exercises"]) for module in data["modules"]]

    @property
    def names(self) -> list[str]:
        return [name for _, names in self.modules for name in names]

    def exercise_title(self, name: str) -> str:
        readme = self.course / "exercises" / name / "readme.md"
        return readme.read_text(encoding="utf-8").splitlines()[0].lstrip("# ").strip()

    def resolve(self, wanted: str) -> str | None:
        padded = wanted.zfill(2) if wanted.isdigit() else wanted
        return next((name for name in self.names if padded in (name, short(name))), None)

    def done(self) -> set[str]:
        return self.solved() if self.solved else set()

    def state(self, name: str) -> str:
        return "done" if name in self.done() else "todo"

    def tag(self, name: str) -> str:
        """The state label of an exercise, shown only where progress is kept."""
        if not self.solved:
            return ""
        return f'<span class="state" data-state="{self.state(name)}">{self.text(self.state(name))}</span>'

    def card(self, wanted: str) -> str:
        name = self.resolve(wanted)
        if name is None:
            raise ValueError(f"{self.course.name}: the lesson names an unknown exercise {wanted}")
        command = f"rising pull {self.course.name}/{short(name)}"
        return (
            f'<section class="card" data-ex="{html.escape(name)}">'
            f'<header><span class="eyebrow">{self.text("try")}</span>{self.tag(name)}</header>'
            f"<h3>{html.escape(self.exercise_title(name))}</h3>"
            f'<pre tabindex="0"><code>{html.escape(command)}</code></pre>'
            f"<p>{self.text('then')}</p></section>"
        )

    def lesson_of(self, name: str) -> Path | None:
        """The first lesson whose `exercise` blocks include `name`."""
        for lesson in self.lessons:
            text = lesson.read_text(encoding="utf-8")
            for block in text.split("```exercise\n")[1:]:
                if any(self.resolve(item) == name for item in block.partition("```")[0].split()):
                    return lesson
        return None

    def bar(self, links: str) -> str:
        count = ""
        if self.solved:
            shown = self.text("count", done=len(self.done()), total=len(self.names))
            count = f'<span id="count">{shown}</span>'
        return f'<div class="bar">{links}{count}</div>'

    def live(self) -> str:
        if not self.solved:
            return ""
        labels = {key: self.text(key) for key in ("todo", "done")}
        labels["count"] = TEXT[self.lang]["count"].replace("{total}", str(len(self.names)))
        return (
            f"<script>const labels = {json.dumps(labels).replace('<', '\\u003c')};{LIVE}</script>"
        )

    def shell(self, links: str, body: str) -> str:
        return f"{self.bar(links)}<main>{self.banner}{body}</main>{self.live()}"

    def entry(self) -> tuple[str, str]:
        """Where the Continue button goes, and what it says."""
        lessons = self.lessons
        pending = next((name for name in self.names if name not in self.done()), None)
        if not self.solved or len(self.done()) == 0 or pending is None:
            first = f"{self.base}{lessons[0].stem}"
            if self.solved and pending is None:
                return first, self.text("finish")
            return first, self.text("start")
        lesson = self.lesson_of(pending)
        target = f"{self.base}{lesson.stem}" if lesson else f"{self.base}{lessons[0].stem}"
        return target, self.text("next", title=self.exercise_title(pending))

    def index(self) -> str:
        items = "".join(
            f'<li><a href="{self.base}{lesson.stem}">{html.escape(title_of(lesson))}</a></li>'
            for lesson in self.lessons
        )
        target, label = self.entry()
        button = f'<a class="cta" href="{target}">{html.escape(label)}</a>'
        modules = ""
        if self.solved:
            for title, names in self.modules:
                rows = "".join(
                    f'<li data-ex="{html.escape(name)}">'
                    f"<span><code>{short(name)}</code> {html.escape(self.exercise_title(name))}</span>"
                    f"{self.tag(name)}</li>"
                    for name in names
                )
                tally = f"{len([n for n in names if n in self.done()])}/{len(names)}"
                modules += (
                    f'<details data-module="{" ".join(names)}"><summary>{html.escape(title)} '
                    f'<span class="tally state">{tally}</span></summary>'
                    f'<ul class="exercise-list">{rows}</ul></details>'
                )
        body = (
            f"<h1>{html.escape(self.title)}</h1>{button}"
            f"<h2>{self.text('lessons')}</h2><ol>{items}</ol>"
            + (f"<h2>{self.text('exercises')}</h2>{modules}" if modules else "")
        )
        return page(
            self.title, self.shell(f"<a href='{self.base}'>rising</a>", body), self.lang, self.head
        )

    def lesson(self, stem: str) -> str:
        lessons = self.lessons
        at = [lesson.stem for lesson in lessons].index(stem)
        links = [f'<a href="{self.base}">{html.escape(self.title)}</a>']
        footer = ""
        if at > 0:
            before = lessons[at - 1]
            footer += f'<a href="{self.base}{before.stem}">← {html.escape(title_of(before))}</a>'
        if at + 1 < len(lessons):
            after = lessons[at + 1]
            footer += f'<a href="{self.base}{after.stem}">{html.escape(title_of(after))} →</a>'
        text = lessons[at].read_text(encoding="utf-8")
        body = markdown(self.base, self.card).render(text) + f"<footer>{footer}</footer>"
        return page(title_of(lessons[at]), self.shell("".join(links), body), self.lang, self.head)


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
        elif path == "status.json":
            self.reply("application/json", json.dumps({"solved": sorted(self.pages.done())}))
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


def server(
    course: Path, title: str, lang: str, port: int | None, solved: Callable[[], set[str]]
) -> ThreadingHTTPServer:
    """A server on this machine only. Without a port, PORT if it is free."""
    handler = partial(Handler, pages=Pages(course, title, lang, solved=solved))
    if port is not None:
        return ThreadingHTTPServer(("127.0.0.1", port), handler)
    try:
        return ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    except OSError:
        return ThreadingHTTPServer(("127.0.0.1", 0), handler)
