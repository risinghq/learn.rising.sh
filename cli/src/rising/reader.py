"""Render a course as a path of small steps, and serve it on the learner's machine.

A lesson is `lessons/*.md`: Markdown with `$` math, which becomes MathML, so a page needs nothing
from the network. The reader cuts each lesson at its `##` headings into reading steps, then adds
one step per exercise the lesson names, so the learner reads a little, then does a task. A
`figure` block names a script in `figures/` that draws into the element `figure-<name>`.

A lesson names its exercises in `exercise` blocks (one id per line) or, without a block, by
mentioning `<course>/<id>`. An exercise belongs to the first lesson that names it. The course
home groups lessons into the units of `course.toml`.

On the learner's machine `Pages` gets `solved`, which reads the progress `rising` keeps. Pages then
show each exercise's state and poll `status.json`, so a step turns solved when `rising watch`
passes the exercise. `rising.site` writes the same pages as files for the public copy.
"""

import html
import json
import re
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

EXERCISE_BLOCK = re.compile(r"^```exercise\n(.*?)^```\n?", re.S | re.M)

TEXT = {
    "en": {
        "count": "{done} of {total} exercises solved",
        "units": "{lessons} lessons, {exercises} exercises",
        "tasks": "{n} exercises",
        "start": "Start the course",
        "resume": "Continue: {title}",
        "finish": "You solved every exercise. Read the course again from the start.",
        "todo": "To do",
        "done": "Solved",
        "copy": "Copy",
        "copied": "Copied",
        "hints": "Hints",
        "lesson": "Lesson {n}",
        "step": "Step {i} of {n}",
        "exercise": "Exercise {id}",
        "pull": "1. Create the files",
        "check": "2. Solve it in your editor, then check it",
        "checkhelp": "Run it inside the exercise folder. `rising watch` checks again on every save.",
        "back": "Back",
        "next": "Next",
        "nextlesson": "Next lesson: {title}",
        "tocourse": "Back to the course",
        "solved": "Solved. Go on to the next step.",
    },
    "es": {
        "count": "{done} de {total} ejercicios resueltos",
        "units": "{lessons} lecciones, {exercises} ejercicios",
        "tasks": "{n} ejercicios",
        "start": "Empezar el curso",
        "resume": "Continuar: {title}",
        "finish": "Resolviste todos los ejercicios. Puedes releer el curso desde el inicio.",
        "todo": "Pendiente",
        "done": "Resuelto",
        "copy": "Copiar",
        "copied": "Copiado",
        "hints": "Pistas",
        "lesson": "Lección {n}",
        "step": "Paso {i} de {n}",
        "exercise": "Ejercicio {id}",
        "pull": "1. Crea los archivos",
        "check": "2. Resuélvelo en tu editor y compruébalo",
        "checkhelp": (
            "Ejecútalo dentro de la carpeta del ejercicio. "
            "`rising watch` vuelve a comprobar cada vez que guardas."
        ),
        "back": "Atrás",
        "next": "Siguiente",
        "nextlesson": "Siguiente lección: {title}",
        "tocourse": "Volver al curso",
        "solved": "Resuelto. Sigue con el siguiente paso.",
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
h1,h2,h3{line-height:1.25} h1{font-size:2rem;margin:.3rem 0 1rem} h2{margin-top:2.5rem}
p,li{max-width:70ch}
pre{padding:.8rem 1rem;overflow-x:auto;border-radius:.5rem;background:var(--soft);
border:1px solid var(--line)}
code{font:.9em ui-monospace,monospace}
:not(pre)>code{padding:.1em .3em;border-radius:.25rem;background:var(--soft)}
math[display=block]{margin:1rem 0;overflow-x:auto}
aside{margin:0 0 1rem;color:var(--muted);font-size:.85rem}
.cards{display:grid;gap:.8rem;margin:1.5rem 0}
.card{display:grid;gap:.2rem;padding:1rem 1.2rem;border:1px solid var(--line);border-radius:.6rem;
text-decoration:none;color:var(--text)}
.card:hover{border-color:var(--accent)}
.card strong{font-size:1.15rem;color:var(--accent)}
.card small{color:var(--muted)}
.steps{padding-left:1.2rem}
.steps pre{white-space:pre-wrap;overflow-wrap:anywhere}
.eyebrow{font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.lead{color:var(--muted)}
.cta,.btn{display:inline-block;padding:.6rem 1.2rem;border-radius:.5rem;font:inherit;
font-weight:600;text-decoration:none;border:1px solid var(--accent);cursor:pointer}
.cta,.btn.primary{background:var(--accent);color:var(--accent-text)}
.btn{background:transparent;color:var(--accent)}
.state{display:inline-block;padding:0 .6rem;border-radius:1rem;border:1px solid var(--line);
font-size:.8rem;font-weight:400;white-space:nowrap;color:var(--muted)}
.state[data-state=done]{border-color:var(--ok);background:var(--ok-bg);color:var(--ok)}
progress{width:100%;height:.6rem;accent-color:var(--accent)}
.units section{margin-top:2rem}
.units h2{display:flex;justify-content:space-between;gap:1rem;align-items:baseline;margin:0 0 .5rem;
font-size:1.2rem}
.lessons{margin:0;padding:0;list-style:none;border:1px solid var(--line);border-radius:.6rem}
.lessons li{display:flex;justify-content:space-between;gap:1rem;align-items:center;
padding:.6rem 1rem;max-width:none;border-top:1px solid var(--line)}
.lessons li:first-child{border-top:0}
.lessons a{text-decoration:none;font-weight:500}
.lessons .n{color:var(--muted);margin-right:.6rem;font-variant-numeric:tabular-nums}
.rail{display:flex;flex-wrap:wrap;gap:.3rem;margin:0 0 1rem}
.rail a{width:1.6rem;height:.5rem;border-radius:.25rem;background:var(--line)}
.rail a[data-kind=exercise]{background:var(--soft);border:1px solid var(--accent)}
.rail a[data-state=done]{background:var(--ok);border-color:var(--ok)}
.rail a[aria-current]{outline:2px solid var(--text);outline-offset:2px}
.panel{margin:1.5rem 0;padding:1rem 1.2rem;border:1px solid var(--line);border-radius:.6rem;
background:var(--soft)}
.panel[data-state=done]{border-color:var(--ok)}
.panel h2{margin:1rem 0 .4rem;font-size:1rem}
.panel p{margin:.3rem 0}
.panel .help{color:var(--muted);font-size:.95rem}
.cmd{display:flex;gap:.5rem;align-items:stretch;margin:.4rem 0}
.cmd pre{flex:1;margin:0}
.cmd .btn{padding:.2rem .8rem}
.win{display:none;margin:1rem 0;padding:.6rem 1rem;border-radius:.5rem;background:var(--ok-bg);
color:var(--ok);font-weight:600}
.panel[data-state=done]~.win{display:block}
details{margin:.6rem 0;border:1px solid var(--line);border-radius:.5rem}
summary{cursor:pointer;font-weight:600;padding:.5rem 1rem}
details>div{padding:0 1rem}
footer{display:flex;justify-content:space-between;gap:1rem;margin-top:2.5rem;padding-top:1rem;
border-top:1px solid var(--line)}
input[type=range]{width:100%}
.plots{display:flex;flex-wrap:wrap;gap:1rem}
.plots figure{flex:1 1 17rem;margin:0;font-size:.9rem}
.plots svg{width:100%;height:19rem;border:1px solid var(--line);border-radius:.4rem}
svg *{fill:none;stroke-width:1.5px;vector-effect:non-scaling-stroke}
.axis{stroke:#8885} .exact{stroke:#888;stroke-dasharray:5 4}
path.euler{stroke:var(--euler)} path.leapfrog{stroke:var(--leapfrog)}
b.euler{color:var(--euler)} b.leapfrog{color:var(--leapfrog)}
"""

# Copies a command. `copied` is defined before it by `Pages.scripts`.
COPY = """
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  navigator.clipboard.writeText(button.dataset.copy);
  const label = button.textContent;
  button.textContent = copied;
  setTimeout(() => { button.textContent = label; }, 1500);
});
"""

# Polls the learner's progress and updates every state on the page.
# `labels` is defined before it by `Pages.scripts`.
LIVE = """
async function refresh() {
  try {
    const status = await (await fetch("/status.json", {cache: "no-store"})).json();
    const solved = new Set(status.solved);
    for (const node of document.querySelectorAll("[data-ex]")) {
      const state = solved.has(node.dataset.ex) ? "done" : "todo";
      node.dataset.state = state;
      const pill = node.querySelector(".state");
      if (pill) { pill.dataset.state = state; pill.textContent = labels[state]; }
    }
    for (const node of document.querySelectorAll("[data-group]")) {
      const names = node.dataset.group.split(" ");
      const count = names.filter((name) => solved.has(name)).length;
      const pill = node.querySelector(".tally");
      pill.textContent = count + "/" + names.length;
      pill.dataset.state = count === names.length ? "done" : "todo";
    }
    const count = document.getElementById("count");
    if (count) count.textContent = labels.count.replace("{done}", solved.size);
    const meter = document.getElementById("meter");
    if (meter) meter.value = solved.size;
  } catch {}
}
setInterval(refresh, 2000);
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

    parser.add_render_rule("fence", blocks)
    return parser


def heading(line: str) -> str:
    return line.lstrip("# ").strip()


def unnumbered(title: str) -> str:
    """A title without its leading "3. ": the page shows its own position."""
    return re.sub(r"^\d+\.\s+", "", title)


def title_of(lesson: Path) -> str:
    return unnumbered(heading(lesson.read_text(encoding="utf-8").splitlines()[0]))


PULL_LINE = re.compile(r"^(rising pull .*|cd \S+)\n?", re.MULTILINE)
TEST_PARAGRAPH = re.compile(r"\n*Run `rising test`[^\n]*(\n[^\n]+)*\s*\Z")


def without_commands(task: str) -> str:
    """The task text without the pull and test steps the panel already shows. A readme ends
    with `rising pull ...`, `cd ...` and a "Run `rising test`" paragraph; the panel prints them
    once, with the folder to enter."""
    task = TEST_PARAGRAPH.sub("\n", task)
    return re.sub(r"```sh\n\s*```\n*", "", re.sub(r"```sh\n.*?```", _strip_pull, task, flags=re.S))


def _strip_pull(block: re.Match[str]) -> str:
    text = block.group(0)
    if "rising pull" not in text:
        return text
    return PULL_LINE.sub("", text)


def short(name: str) -> str:
    """The id a learner types: "1.3" or "03"."""
    return name.split("-", 1)[0]


def script_json(value: object) -> str:
    return json.dumps(value).replace("<", "\\u003c")


def page(title: str, body: str, lang: str, head: str = "") -> str:
    return (
        f'<!doctype html><html lang="{lang}"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f"{head}<title>{html.escape(title)}</title><style>{STYLE}</style>{body}</html>"
    )


def sections(text: str) -> list[tuple[str, str]]:
    """Cut a lesson at its `##` headings. A section is a title and Markdown that opens with a
    `#` heading. A section with nothing but `exercise` blocks under its heading is dropped."""
    lines = text.splitlines()
    starts = [
        token.map[0]
        for token in MarkdownIt("commonmark").parse(text)
        if token.type == "heading_open" and token.tag == "h2" and token.map
    ]
    found = []
    for begin, end in zip([0, *starts], [*starts, len(lines)], strict=False):
        chunk = lines[begin:end]
        body = "\n".join(chunk[1:])
        if chunk and EXERCISE_BLOCK.sub("", body).strip():
            title = heading(chunk[0])
            if begin == 0:
                title = unnumbered(title)
            found.append((title, f"# {title}\n{body}"))
    return found


@dataclass(frozen=True)
class Step:
    """One page of a lesson: a piece of reading, or one exercise."""

    title: str
    text: str = ""
    exercise: str = ""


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

    def resolve(self, wanted: str) -> str | None:
        padded = wanted.zfill(2) if wanted.isdigit() else wanted
        return next((name for name in self.names if padded in (name, short(name))), None)

    def exercise_file(self, name: str, file: str) -> list[str]:
        path = self.course / "exercises" / name / file
        return path.read_text(encoding="utf-8").splitlines() if path.is_file() else []

    def exercise_title(self, name: str) -> str:
        return heading(self.exercise_file(name, "readme.md")[0])

    def named_in(self, text: str) -> list[str]:
        """The exercises a lesson names: its `exercise` blocks, else its `<course>/<id>` mentions."""
        blocks = EXERCISE_BLOCK.findall(text)
        if blocks:
            names = [self.resolve(item) for block in blocks for item in block.split()]
            if None in names:
                raise ValueError(f"{self.course.name}: a lesson names an unknown exercise")
        else:
            slug = re.escape(self.course.name)
            mentions = re.findall(rf"\b{slug}/(\d+(?:\.\d+)?)\b", text)
            names = [self.resolve(item) for item in mentions]
        return list(dict.fromkeys(name for name in names if name))

    @cached_property
    def plan(self) -> dict[str, list[Step]]:
        """The steps of each lesson, in course order. An exercise belongs to the first lesson
        that names it."""
        taken: set[str] = set()
        plan = {}
        for lesson in self.lessons:
            text = lesson.read_text(encoding="utf-8")
            reading = [Step(title, body) for title, body in sections(text)]
            fresh = [name for name in self.named_in(text) if name not in taken]
            taken.update(fresh)
            plan[lesson.stem] = reading + [Step(self.exercise_title(n), exercise=n) for n in fresh]
        return plan

    def exercises_of(self, stem: str) -> list[str]:
        return [step.exercise for step in self.plan[stem] if step.exercise]

    @cached_property
    def units(self) -> list[tuple[str, list[str]]]:
        """Lessons grouped by the unit of their first exercise. A lesson without an exercise
        stays with the lesson before it."""
        unit_of = {name: title for title, names in self.modules for name in names}
        units: list[tuple[str, list[str]]] = []
        current = self.modules[0][0]
        for lesson in self.lessons:
            names = self.exercises_of(lesson.stem)
            current = unit_of[names[0]] if names else current
            if not units or units[-1][0] != current:
                units.append((current, []))
            units[-1][1].append(lesson.stem)
        return units

    def sequence(self) -> list[tuple[str, int]]:
        """Every step of the course in order, as (lesson, step number from 1)."""
        return [(stem, i) for stem, steps in self.plan.items() for i in range(1, len(steps) + 1)]

    def done(self) -> set[str]:
        return self.solved() if self.solved else set()

    def state(self, name: str) -> str:
        return "done" if name in self.done() else "todo"

    def url(self, stem: str, number: int = 1) -> str:
        return f"{self.base}{stem}/{number}"

    def lesson_title(self, stem: str) -> str:
        return title_of(self.course / "lessons" / f"{stem}.md")

    def pill(self, name: str) -> str:
        """The state of an exercise, shown only where progress is kept."""
        if not self.solved:
            return ""
        state = self.state(name)
        return f'<span class="state" data-state="{state}">{self.text(state)}</span>'

    def tally(self, names: list[str]) -> str:
        if not names:
            return ""
        if not self.solved:
            return f'<span class="state">{self.text("tasks", n=len(names))}</span>'
        done = len([name for name in names if name in self.done()])
        state = "done" if done == len(names) else "todo"
        return f'<span class="tally state" data-state="{state}">{done}/{len(names)}</span>'

    def group(self, names: list[str]) -> str:
        if not names or not self.solved:
            return ""
        return f' data-group="{" ".join(names)}"'

    def scripts(self) -> str:
        live = ""
        if self.solved:
            labels = {key: self.text(key) for key in ("todo", "done")}
            labels["count"] = TEXT[self.lang]["count"].replace("{total}", str(len(self.names)))
            live = f"const labels = {script_json(labels)};{LIVE}"
        return f"<script>const copied = {script_json(self.text('copied'))};{COPY}{live}</script>"

    def bar(self, links: str) -> str:
        count = ""
        if self.solved:
            shown = self.text("count", done=len(self.done()), total=len(self.names))
            count = f'<span id="count">{shown}</span>'
        return f'<div class="bar">{links}{count}</div>'

    def shell(self, links: str, body: str) -> str:
        return f"{self.bar(links)}<main>{self.banner}{body}</main>{self.scripts()}"

    def entry(self) -> tuple[str, str]:
        """Where the Continue button goes, and what it says."""
        sequence = self.sequence()
        first = self.url(*sequence[0])
        if not self.solved or not self.done():
            return first, self.text("start")
        for stem, number in sequence:
            step = self.plan[stem][number - 1]
            if step.exercise and step.exercise not in self.done():
                return self.url(stem, number), self.text("resume", title=step.title)
        return first, self.text("finish")

    def index(self) -> str:
        target, label = self.entry()
        meter = ""
        if self.solved:
            meter = f'<progress id="meter" max="{len(self.names)}" value="{len(self.done())}"></progress>'
        number = 0
        units = ""
        for unit, stems in self.units:
            rows = ""
            unit_names: list[str] = []
            for stem in stems:
                number += 1
                names = self.exercises_of(stem)
                unit_names += names
                rows += (
                    f"<li{self.group(names)}><span><span class='n'>{number}</span>"
                    f'<a href="{self.url(stem)}">{html.escape(self.lesson_title(stem))}</a></span>'
                    f"{self.tally(names)}</li>"
                )
            units += (
                f"<section{self.group(unit_names)}><h2><span>{html.escape(unnumbered(unit))}</span>"
                f'{self.tally(unit_names)}</h2><ol class="lessons">{rows}</ol></section>'
            )
        summary = self.text("units", lessons=len(self.lessons), exercises=len(self.names))
        body = (
            f"<h1>{html.escape(self.title)}</h1><p class='lead'>{summary}</p>{meter}"
            f'<p><a class="cta" href="{target}">{html.escape(label)}</a></p>'
            f'<div class="units">{units}</div>'
        )
        links = f"<a href='{self.base}'>rising</a>"
        return page(self.title, self.shell(links, body), self.lang, self.head)

    def rail(self, stem: str, current: int) -> str:
        links = ""
        for number, step in enumerate(self.plan[stem], 1):
            kind = "exercise" if step.exercise else "read"
            extra = ""
            if step.exercise:
                extra = f' data-ex="{html.escape(step.exercise)}" data-state="{self.state(step.exercise)}"'
            here = ' aria-current="step"' if number == current else ""
            label = html.escape(step.title)
            links += (
                f'<a href="{self.url(stem, number)}" data-kind="{kind}"{extra}{here} '
                f'title="{label}" aria-label="{label}"></a>'
            )
        return f'<nav class="rail">{links}</nav>'

    def command(self, command: str) -> str:
        shown = html.escape(command)
        return (
            f'<div class="cmd"><pre tabindex="0"><code>{shown}</code></pre>'
            f'<button class="btn" data-copy="{shown}">{self.text("copy")}</button></div>'
        )

    def exercise_panel(self, name: str) -> str:
        render = markdown(self.base)
        task = render.render(without_commands("\n".join(self.exercise_file(name, "readme.md")[1:])))
        hints = "\n".join(self.exercise_file(name, "hints.md")[1:])
        hint = ""
        if hints.strip():
            hint = (
                f"<details><summary>{self.text('hints')}</summary>"
                f"<div>{render.render(hints)}</div></details>"
            )
        pull = f"rising pull {self.course.name}/{short(name)}\ncd {name}"
        return (
            f'<section class="panel" data-ex="{html.escape(name)}" data-state="{self.state(name)}">'
            f'<span class="eyebrow">{self.text("exercise", id=short(name))}</span> {self.pill(name)}'
            f"{task}<h2>{self.text('pull')}</h2>{self.command(pull)}"
            f"<h2>{self.text('check')}</h2>{self.command('rising test')}"
            f'<p class="help">{render.renderInline(self.text("checkhelp"))}</p></section>'
            f'<div class="win">{self.text("solved")}</div>{hint}'
        )

    def footer(self, stem: str, number: int) -> str:
        sequence = self.sequence()
        at = sequence.index((stem, number))
        back = ""
        if at > 0:
            back = f'<a class="btn" href="{self.url(*sequence[at - 1])}">{self.text("back")}</a>'
        if at + 1 < len(sequence):
            after = sequence[at + 1]
            if after[0] == stem:
                label = self.text("next")
            else:
                label = self.text("nextlesson", title=html.escape(self.lesson_title(after[0])))
            forward = f'<a class="btn primary" href="{self.url(*after)}">{label}</a>'
        else:
            forward = f'<a class="btn primary" href="{self.base}">{self.text("tocourse")}</a>'
        return f"<footer><span>{back}</span>{forward}</footer>"

    def step(self, stem: str, number: int) -> str:
        steps = self.plan[stem]
        step = steps[number - 1]
        position = list(self.plan).index(stem) + 1
        eyebrow = (
            f'<span class="eyebrow">{self.text("lesson", n=position)} · '
            f"{html.escape(self.lesson_title(stem))} · "
            f"{self.text('step', i=number, n=len(steps))}</span>"
        )
        if step.exercise:
            content = f"<h1>{html.escape(step.title)}</h1>{self.exercise_panel(step.exercise)}"
        else:
            content = markdown(self.base).render(step.text)
        body = self.rail(stem, number) + eyebrow + content + self.footer(stem, number)
        links = f'<a href="{self.base}">{html.escape(self.title)}</a>'
        return page(step.title, self.shell(links, body), self.lang, self.head)


class Handler(BaseHTTPRequestHandler):
    def __init__(self, *args: object, pages: Pages) -> None:
        self.pages = pages
        super().__init__(*args)

    def do_GET(self) -> None:
        # Only names found by listing the course's folders are served, so a path
        # can never reach outside them.
        path = self.path.partition("?")[0].strip("/")
        stem, _, number = path.partition("/")
        figures = {f"figures/{f.name}": f for f in self.pages.figures}
        plan = self.pages.plan
        if not path:
            self.reply("text/html", self.pages.index())
        elif path == "status.json":
            self.reply("application/json", json.dumps({"solved": sorted(self.pages.done())}))
        elif stem in plan and (
            not number or (number.isdigit() and 1 <= int(number) <= len(plan[stem]))
        ):
            self.reply("text/html", self.pages.step(stem, int(number or 1)))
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
