"""The `rising` command."""

import argparse
import sys
import webbrowser
from functools import partial
from pathlib import Path

from rising import local, reader
from rising.errors import CliError


def pull(args: argparse.Namespace) -> int:
    course, name, target = local.locate(args.exercise)
    if args.force:
        local.reset(course, name, target)
    else:
        local.start(course, name, target)
    return 0


def test(_: argparse.Namespace) -> int:
    return local.check(*local.locate(None))


def only_course(slug: str | None) -> local.Course:
    """The course named, else the one around this directory, else the only one there is."""
    courses = local.courses()
    if slug is None:
        if found := local.here():
            return found[0]
        if len(courses) == 1:
            return next(iter(courses.values()))
    if slug in courses:
        return courses[slug]
    raise CliError("unknown_course", f"Elige un curso: {', '.join(courses)}.")


def list_(args: argparse.Namespace) -> int:
    if args.course is None and len(local.courses()) > 1 and not local.here():
        for slug, course in local.courses().items():
            print(f"{slug:<12} {course.title}")
        return 0
    local.listing(only_course(args.course))
    return 0


def next_(args: argparse.Namespace) -> int:
    course = only_course(args.course)
    name = local.next_unsolved(course)
    if name is None:
        print(course.text("done"))
        return 0
    # Inside an exercise's directory, the next one goes beside it.
    found = local.here()
    base = found[2].parent if found else Path.cwd()
    local.start(course, name, base / name)
    return 0


def show(args: argparse.Namespace) -> int:
    course, name, _ = local.locate(args.exercise)
    local.show(course, name, "readme.md")
    return 0


def hint(args: argparse.Namespace) -> int:
    course, name, _ = local.locate(args.exercise)
    local.show(course, name, "hints.md")
    return 0


def read(args: argparse.Namespace) -> int:
    course = only_course(args.course)
    folder = local.COURSES / course.slug
    if not (folder / "lessons").is_dir():
        raise CliError("no_lessons", f"{course.slug} todavía no tiene lecciones para leer.")
    progress = partial(local.solved, course)
    with reader.server(folder, course.title, course.lang, args.port, progress) as pages:
        url = f"http://127.0.0.1:{pages.server_port}/"
        print(f"{course.title}: {url}\nCtrl+C termina.")
        if not args.no_browser:
            webbrowser.open(url)
        pages.serve_forever()
    return 0


def reset(args: argparse.Namespace) -> int:
    local.reset(*local.locate(args.exercise))
    return 0


def watch(args: argparse.Namespace) -> int:
    return local.watch(*local.locate(args.exercise))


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
    one = commands.add_parser("read", help="abre las lecciones de un curso en tu navegador")
    one.add_argument("course", metavar="curso", nargs="?")
    one.add_argument("--port", type=int, help=f"por defecto {reader.PORT}")
    one.add_argument("--no-browser", action="store_true", help="solo muestra la dirección")
    one.set_defaults(run=read)
    for verb, run, text in (
        ("list", list_, "lista los ejercicios de un curso de terminal"),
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
