"""Write the public, read-only copy of the courses as static files.

    python -m rising.site COURSES_DIR OUT_DIR REVISION

Each course gets `/<slug>/` with its steps (`/<slug>/<lesson>/<n>`) and figures, drawn by the same code `rising read`
serves. Every page links to the install instructions, because the exercises run only on the
learner's machine. `REVISION` goes in a `<meta name="revision">` on the home page and on each
course page, which is how a deploy check knows the new files are live.
"""

import html
import shutil
import sys
import tomllib
from pathlib import Path

from rising.reader import Pages, page

INSTALL = 'uv tool install "rising[web] @ git+https://github.com/risinghq/learn.rising.sh#subdirectory=cli"'

BANNER = {
    "es": (
        "Esta es una copia de solo lectura. Para hacer los ejercicios, instala rising y ejecuta "
        "<code>rising read {slug}</code>."
    ),
    "en": (
        "This is a read-only copy. To do the exercises, install rising and run "
        "<code>rising read {slug}</code>."
    ),
}


LINK = {"es": "Cómo instalarlo", "en": "How to install it"}


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def build_course(folder: Path, out: Path, revision: str) -> tuple[str, str]:
    manifest = tomllib.loads((folder / "course.toml").read_text(encoding="utf-8"))
    slug, lang = folder.name, manifest["lang"]
    stamp = f'<meta name="revision" content="{html.escape(revision)}">'
    banner = f"<aside>{BANNER[lang].format(slug=slug)} <a href='/'>{LINK[lang]}</a></aside>"
    pages = Pages(folder, manifest["title"], lang, f"/{slug}/", head=stamp, banner=banner)
    write(out / slug / "index.html", pages.index())
    for stem, number in pages.sequence():
        write(out / slug / stem / f"{number}.html", pages.step(stem, number))
    for figure in pages.figures:
        write(out / slug / "figures" / figure.name, figure.read_text(encoding="utf-8"))
    return slug, manifest["title"]


def home(courses: list[tuple[str, str]], revision: str) -> str:
    stamp = f'<meta name="revision" content="{html.escape(revision)}">'
    items = "".join(
        f'<li><a href="/{slug}/">{html.escape(title)}</a></li>' for slug, title in courses
    )
    body = (
        "<main><h1>rising</h1>"
        "<p>Cursos que corren en tu máquina, sin cuenta y sin conexión. "
        "Aquí puedes leer las lecciones; los ejercicios se hacen en tu editor.</p>"
        f"<ul>{items}</ul>"
        "<h2>Instala rising</h2>"
        f"<pre><code>{html.escape(INSTALL)}\nrising read git</code></pre>"
        "<p>Necesitas <a href='https://docs.astral.sh/uv/'>uv</a>.</p></main>"
    )
    return page("rising", body, "es", stamp)


def build(courses: Path, out: Path, revision: str) -> None:
    shutil.rmtree(out, ignore_errors=True)
    built = [
        build_course(manifest.parent, out, revision)
        for manifest in sorted(courses.glob("*/course.toml"))
        if (manifest.parent / "lessons").is_dir()
    ]
    write(out / "index.html", home(built, revision))


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3])
