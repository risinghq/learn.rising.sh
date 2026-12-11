"""What each page shows: the words, the progress and the links, as data for a template.

A `View` joins the syllabus with the learner's progress. It builds a context per page and leaves
the markup to `templates/`. Links start at `base`: "/" on the learner's machine, "/<course>/" on
the public copy. `solved` names the exercises the learner has solved. It is None on the public
copy, which shows no progress and polls nothing.
"""

import tomllib
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from markupsafe import Markup

from rising.reader import markdown, templates
from rising.reader.syllabus import Syllabus, short, unnumbered

TEXT = tomllib.loads(Path(__file__).with_name("text.toml").read_text(encoding="utf-8"))

type Context = dict[str, Any]


@dataclass(frozen=True)
class View:
    syllabus: Syllabus
    base: str = "/"
    solved: Callable[[], set[str]] | None = field(default=None, compare=False)
    revision: str = ""
    public: bool = False

    @property
    def live(self) -> bool:
        return self.solved is not None

    def text(self, key: str, **values: object) -> str:
        return TEXT[self.syllabus.lang][key].format(**values)

    def done(self) -> set[str]:
        return self.solved() if self.solved else set()

    def state(self, name: str) -> str:
        return "done" if name in self.done() else "todo"

    def url(self, stem: str, number: int = 1) -> str:
        return f"{self.base}{stem}/{number}"

    def page(self, template: str, title: str, **context: object) -> str:
        """A page around `context`, with what every page shares."""
        total = len(self.syllabus.names)
        labels = {
            "todo": self.text("todo"),
            "done": self.text("done"),
            "count": self.text("count", done="{done}", total=total),
        }
        return templates.render(
            template,
            lang=self.syllabus.lang,
            title=title,
            revision=self.revision,
            live=self.live,
            labels=labels,
            words=TEXT[self.syllabus.lang],
            count=self.text("count", done=len(self.done()), total=total),
            banner=self.banner(),
            **context,
        )

    def banner(self) -> Context | None:
        if not self.public:
            return None
        return {
            "text": self.text("banner"),
            "command": f"rising read {self.syllabus.slug}",
            "link": self.text("install"),
        }

    def tally(self, names: list[str]) -> Context | None:
        """The pill that counts the exercises of a lesson or unit."""
        if not names:
            return None
        if not self.live:
            return {"text": self.text("tasks", n=len(names)), "state": "", "live": False}
        done = len([name for name in names if name in self.done()])
        state = "done" if done == len(names) else "todo"
        return {"text": f"{done}/{len(names)}", "state": state, "live": True}

    def group(self, names: list[str]) -> str:
        """The exercises a script recounts when progress changes."""
        return " ".join(names) if self.live and names else ""

    def entry(self) -> tuple[str, str]:
        """Where the Continue button goes, and what it says."""
        sequence = self.syllabus.sequence()
        first = self.url(*sequence[0])
        if not self.live or not self.done():
            return first, self.text("start")
        for stem, number in sequence:
            step = self.syllabus.plan[stem][number - 1]
            if step.exercise and step.exercise not in self.done():
                return self.url(stem, number), self.text("resume", title=step.title)
        return first, self.text("finish")

    def index(self) -> str:
        syllabus = self.syllabus
        target, label = self.entry()
        units = []
        number = 0
        for unit, stems in syllabus.units:
            lessons = []
            unit_names: list[str] = []
            for stem in stems:
                number += 1
                names = syllabus.exercises_of(stem)
                unit_names += names
                lessons.append(
                    {
                        "number": number,
                        "url": self.url(stem),
                        "title": syllabus.lesson_title(stem),
                        "tally": self.tally(names),
                        "group": self.group(names),
                    }
                )
            units.append(
                {
                    "title": unnumbered(unit),
                    "tally": self.tally(unit_names),
                    "group": self.group(unit_names),
                    "lessons": lessons,
                }
            )
        return self.page(
            "index.html",
            syllabus.title,
            course=syllabus.title,
            home=self.base,
            summary=self.text(
                "units", lessons=len(syllabus.lessons), exercises=len(syllabus.names)
            ),
            meter={"max": len(syllabus.names), "value": len(self.done())} if self.live else None,
            target=target,
            label=label,
            units=units,
        )

    def step(self, stem: str, number: int) -> str:
        syllabus = self.syllabus
        steps = syllabus.plan[stem]
        step = steps[number - 1]
        position = list(syllabus.plan).index(stem) + 1
        eyebrow = " · ".join(
            [
                self.text("lesson", n=position),
                syllabus.lesson_title(stem),
                self.text("step", i=number, n=len(steps)),
            ]
        )
        return self.page(
            "step.html",
            step.title,
            step=step,
            course=syllabus.title,
            home=self.base,
            eyebrow=eyebrow,
            rail=self.rail(stem, number),
            reading=self.html(step.text) if not step.exercise else None,
            exercise=self.exercise(step.exercise) if step.exercise else None,
            footer=self.footer(stem, number),
        )

    def html(self, text: str) -> Markup:
        return Markup(markdown.parser(self.base).render(text))

    def rail(self, stem: str, current: int) -> list[Context]:
        return [
            {
                "url": self.url(stem, number),
                "title": step.title,
                "kind": "exercise" if step.exercise else "read",
                "exercise": step.exercise,
                "state": self.state(step.exercise) if step.exercise else "",
                "current": number == current,
            }
            for number, step in enumerate(self.syllabus.plan[stem], 1)
        ]

    def exercise(self, name: str) -> Context:
        syllabus = self.syllabus
        hints = syllabus.hints(name)
        return {
            "name": name,
            "state": self.state(name),
            "eyebrow": self.text("exercise", id=short(name)),
            "pill": {"text": self.text(self.state(name)), "state": self.state(name)}
            if self.live
            else None,
            "task": self.html(syllabus.task(name)),
            "hints": self.html(hints) if hints.strip() else None,
            "pull": f"rising pull {syllabus.slug}/{short(name)}\ncd {name}",
            "help": Markup(markdown.parser(self.base).renderInline(self.text("checkhelp"))),
        }

    def footer(self, stem: str, number: int) -> Context:
        sequence = self.syllabus.sequence()
        at = sequence.index((stem, number))
        back = self.url(*sequence[at - 1]) if at > 0 else None
        if at + 1 == len(sequence):
            return {"back": back, "forward": self.base, "forward_label": self.text("tocourse")}
        after = sequence[at + 1]
        label = (
            self.text("next")
            if after[0] == stem
            else self.text("nextlesson", title=self.syllabus.lesson_title(after[0]))
        )
        return {"back": back, "forward": self.url(*after), "forward_label": label}
