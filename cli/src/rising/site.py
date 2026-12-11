"""Write the public, read-only copy of the courses as static files.

    python -m rising.site COURSES_DIR OUT_DIR REVISION

Each course gets `/<slug>/` with its steps (`/<slug>/<lesson>/<n>`) and figures, drawn by the same
code `rising read` serves, and `/static/` holds the reader's stylesheet and scripts. Every page
links to the install instructions, because the exercises run only on the learner's machine.
`REVISION` goes in a `<meta name="revision">` on the home page and on each course page, which is
how a deploy check knows the new files are live.
"""

import shutil
import sys
import tomllib
from dataclasses import dataclass
from pathlib import Path

from rising.reader import Syllabus, View, templates
from rising.reader.view import TEXT

INSTALL = 'uv tool install "rising[web] @ git+https://github.com/risinghq/learn.rising.sh#subdirectory=cli"'
STATIC = Path(__file__).parent / "reader" / "static"


@dataclass(frozen=True)
class Card:
    slug: str
    title: str
    summary: str
    lang: str
    lessons: int
    exercises: int

    @property
    def size(self) -> str:
        home = TEXT["home"]
        text = home["size"].format(lessons=self.lessons, exercises=self.exercises)
        return text + (home["english"] if self.lang == "en" else "")


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def build_course(folder: Path, out: Path, revision: str) -> Card:
    manifest = tomllib.loads((folder / "course.toml").read_text(encoding="utf-8"))
    syllabus = Syllabus(folder, manifest["title"], manifest["lang"])
    view = View(syllabus, base=f"/{syllabus.slug}/", revision=revision, public=True)
    write(out / syllabus.slug / "index.html", view.index())
    for stem, number in syllabus.sequence():
        write(out / syllabus.slug / stem / f"{number}.html", view.step(stem, number))
    for figure in syllabus.figures:
        write(out / syllabus.slug / "figures" / figure.name, figure.read_text(encoding="utf-8"))
    return Card(
        syllabus.slug,
        syllabus.title,
        manifest["summary"],
        syllabus.lang,
        len(syllabus.lessons),
        len(syllabus.names),
    )


def home(cards: list[Card], revision: str) -> str:
    return templates.render(
        "home.html",
        lang="es",
        title="rising",
        revision=revision,
        live=False,
        banner=None,
        home=TEXT["home"],
        cards=cards,
        install=INSTALL,
        first=cards[0].slug if cards else "git",
    )


def build(courses: Path, out: Path, revision: str) -> None:
    shutil.rmtree(out, ignore_errors=True)
    cards = [
        build_course(manifest.parent, out, revision)
        for manifest in sorted(courses.glob("*/course.toml"))
        if (manifest.parent / "lessons").is_dir()
    ]
    write(out / "index.html", home(cards, revision))
    shutil.copytree(STATIC, out / "static")


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3])
