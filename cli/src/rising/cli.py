"""The `rising` command."""

import argparse
import subprocess
import sys
import webbrowser
from functools import partial
from pathlib import Path

from rising import course as catalog
from rising import exercise, install, progress, reader, runtime
from rising import watch as watching
from rising.errors import CliError


def pull(args: argparse.Namespace) -> int:
    course, name, target = catalog.locate(args.exercise)
    if args.force:
        exercise.reset(course, name, target)
    else:
        exercise.start(course, name, target)
    return 0


def test(_: argparse.Namespace) -> int:
    return exercise.check(*catalog.locate(None))


def only_course(slug: str | None) -> catalog.Course:
    """The course named, else the one around this directory, else the only one there is."""
    if slug is not None:
        return catalog.get(slug)
    if found := catalog.here():
        return found[0]
    courses = catalog.courses()
    if len(courses) == 1:
        return next(iter(courses.values()))
    raise CliError("unknown_course", f"Elige un curso: {', '.join(courses) or 'rising list'}.")


def list_(args: argparse.Namespace) -> int:
    if args.course is None and not catalog.here():
        installed = catalog.courses()
        if not installed and catalog.downloads():
            for card in install.catalog():
                print(f"{card['slug']:<24} {card['title']}")
            print("\nrising list CURSO descarga un curso y muestra sus ejercicios.")
            return 0
        if len(installed) != 1:
            for slug, course in installed.items():
                print(f"{slug:<24} {course.title}")
            return 0
    exercise.listing(only_course(args.course))
    return 0


def update(_: argparse.Namespace) -> int:
    """Download every installed course again and drop the course environments built so far."""
    if not catalog.downloads():
        raise CliError("local_courses", "RISING_COURSES apunta a tus cursos: rising no los cambia.")
    installed = catalog.courses()
    if not installed:
        print("No hay cursos instalados. rising list muestra los que hay.")
    for slug in installed:
        install.fetch(slug, catalog.home())
    catalog.courses.cache_clear()
    runtime.clear()
    return 0


def next_(args: argparse.Namespace) -> int:
    course = only_course(args.course)
    name = progress.next_unsolved(course)
    if name is None:
        print(course.text("done"))
        return 0
    # Inside an exercise's directory, the next one goes beside it.
    found = catalog.here()
    base = found[2].parent if found else Path.cwd()
    exercise.start(course, name, base / name)
    return 0


def show(args: argparse.Namespace) -> int:
    course, name, _ = catalog.locate(args.exercise)
    exercise.show(course, name, "readme.md")
    return 0


def hint(args: argparse.Namespace) -> int:
    course, name, _ = catalog.locate(args.exercise)
    exercise.show(course, name, "hints.md")
    return 0


def read(args: argparse.Namespace) -> int:
    course = only_course(args.course)
    folder = course.folder
    if not (folder / "course.json").is_file():
        raise CliError("no_lessons", f"{course.slug} todavía no tiene lecciones para leer.")
    if not reader.built():
        raise CliError(
            "no_reader",
            "Esta instalación de rising no trae el lector. Instálalo con el comando de learn.rising.sh.",
        )
    solved = partial(progress.solved, course)
    with reader.server(folder, args.port, solved) as pages:
        url = f"http://127.0.0.1:{pages.server_port}/"
        print(f"{course.title}: {url}\nCtrl+C termina.")
        if not args.no_browser:
            webbrowser.open(url)
        pages.serve_forever()
    return 0


def python(args: argparse.Namespace) -> int:
    """Run the Python of a course's environment, where its packages are installed."""
    interpreter = runtime.python(only_course(args.course))
    return subprocess.run([interpreter, *args.args]).returncode


def reset(args: argparse.Namespace) -> int:
    exercise.reset(*catalog.locate(args.exercise))
    return 0


def watch(args: argparse.Namespace) -> int:
    return watching.watch(*catalog.locate(args.exercise))


def parser() -> argparse.ArgumentParser:
    root = argparse.ArgumentParser(
        prog="rising", description="Cursos de rising.sh en tu máquina, sin cuenta."
    )
    commands = root.add_subparsers(dest="command", required=True)
    one = commands.add_parser("pull", help="crea un ejercicio en esta carpeta")
    one.add_argument("exercise", metavar="curso/id", help="como git/1.1 o qiskit/3")
    one.add_argument("--force", action="store_true", help="reemplaza lo que ya existe")
    one.set_defaults(run=pull)
    commands.add_parser("test", help="comprueba tu código").set_defaults(run=test)
    commands.add_parser("update", help="descarga de nuevo los cursos instalados").set_defaults(
        run=update
    )
    one = commands.add_parser("read", help="abre las lecciones de un curso en tu navegador")
    one.add_argument("course", metavar="curso", nargs="?")
    one.add_argument("--port", type=int, help=f"por defecto {reader.PORT}")
    one.add_argument("--no-browser", action="store_true", help="solo muestra la dirección")
    one.set_defaults(run=read)
    one = commands.add_parser("python", help="ejecuta el Python del curso, con sus paquetes")
    one.add_argument("--course", metavar="curso", help="sin esto, el de esta carpeta")
    one.add_argument("args", nargs=argparse.REMAINDER, help="lo que recibe python")
    one.set_defaults(run=python)
    for verb, run, text in (
        ("list", list_, "lista los cursos, o los ejercicios de uno"),
        ("next", next_, "crea el primer ejercicio sin resolver"),
    ):
        one = commands.add_parser(verb, help=text)
        one.add_argument("course", metavar="curso", nargs="?")
        one.set_defaults(run=run)
    for verb, run, text in (
        ("show", show, "muestra el enunciado"),
        ("hint", hint, "muestra las pistas"),
        ("watch", watch, "comprueba cada vez que cambia algo"),
        ("reset", reset, "borra tu trabajo y lo crea de nuevo"),
    ):
        one = commands.add_parser(verb, help=text)
        one.add_argument(
            "exercise", metavar="curso/id", nargs="?", help="sin esto, el de esta carpeta"
        )
        one.set_defaults(run=run)
    return root


def main(argv: list[str] | None = None) -> int:
    args = parser().parse_args(argv)
    # `watch` and `read` run for minutes: a pipe must see their output at once.
    sys.stdout.reconfigure(line_buffering=True)
    try:
        return int(args.run(args))
    except CliError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 130
