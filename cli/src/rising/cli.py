"""The `rising` command."""

import argparse
import os
import sys
import time
import webbrowser
import zoneinfo
from pathlib import Path

from rising import exercise, grade, local, reader, store
from rising.client import ApiError, Client

DEFAULT_URL = "https://learn.rising.sh"
# The XP a passing exercise claims. The site caps it per event and per day.
XP_PER_EXERCISE = 10
SIGN_IN = "Ejecuta `rising login` para iniciar sesión."


def signed_in() -> Client:
    saved = store.load_credentials()
    if not saved:
        raise ApiError(0, "signed_out", SIGN_IN)
    return Client(str(saved["url"]), str(saved["token"]))


def login(args: argparse.Namespace) -> int:
    client = Client(args.url or os.environ.get("RISING_URL", DEFAULT_URL))
    codes = client.request("POST", "/auth/device/code")
    print(f"Abre esta dirección en tu navegador:\n\n    {codes['verificationUriComplete']}\n")
    print(f"Inicia sesión si hace falta y comprueba que el código sea {codes['userCode']}.")
    print("Esperando la aprobación...")
    interval = codes["interval"]
    deadline = time.monotonic() + codes["expiresIn"]
    while time.monotonic() < deadline:
        time.sleep(interval)
        try:
            grant = client.request(
                "POST", "/auth/device/token", {"deviceCode": codes["deviceCode"]}
            )
        except ApiError as e:
            if e.reason == "authorization_pending":
                continue
            if e.reason == "slow_down":
                interval = max(interval, e.retry_after)
                continue
            if e.reason == "access_denied":
                raise ApiError(
                    e.status, e.reason, "Rechazaste el acceso desde el navegador."
                ) from None
            raise
        store.save_credentials(client.url, grant["token"], grant["expiresAt"])
        print("Sesión iniciada.")
        return 0
    raise ApiError(0, "expired_code", "El código venció. Ejecuta `rising login` otra vez.")


def logout(_: argparse.Namespace) -> int:
    saved = store.load_credentials()
    if not saved:
        print("No había una sesión iniciada.")
        return 0
    # The token is deleted here only once the site has revoked it.
    signed_in().request("POST", "/auth/logout")
    store.delete_credentials()
    print("Sesión cerrada.")
    return 0


def pull(args: argparse.Namespace) -> int:
    if local.is_local(args.exercise):
        course, name, target = local.locate(args.exercise)
        if args.force:
            local.reset(course, name, target)
        else:
            local.start(course, name, target)
        return 0
    if not exercise.ID.fullmatch(args.exercise):
        raise ApiError(
            0, "bad_id", "El ejercicio se escribe lección/ejercicio, como p1-quickstart/ghz."
        )
    saved = store.load_credentials()
    client = Client(str(saved["url"]) if saved else os.environ.get("RISING_URL", DEFAULT_URL))
    block = exercise.fetch(client, args.exercise)
    code = exercise.write(args.exercise, block, args.force)
    print(
        f"Escribí {code} y {exercise.STATEMENT}. Lee el enunciado, edita {code} y ejecuta `rising test`."
    )
    return 0


def graded() -> tuple[str, dict[str, object]]:
    here = store.load_workspace()
    if not here:
        raise ApiError(
            0, "no_exercise", "Aquí no hay un ejercicio. Ejecuta `rising pull lección/ejercicio`."
        )
    name, file = here
    try:
        code = Path(file.name).read_text(encoding="utf-8")
    except OSError:
        raise ApiError(0, "no_file", f"No se encontró {file.name}.") from None
    result = grade.run(name, code)
    grade.show(result)
    return name, result


def test(_: argparse.Namespace) -> int:
    if not store.load_workspace() and (found := local.here()):
        return local.check(*found)
    return 0 if graded()[1]["passed"] else 1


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
    raise ApiError(0, "unknown_course", f"Elige un curso: {', '.join(courses)}.")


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
        raise ApiError(0, "no_lessons", f"{course.slug} todavía no tiene lecciones para leer.")
    with reader.server(folder, course.title, course.lang, args.port) as pages:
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


def local_zone() -> str | None:
    """The IANA name of this machine's time zone, if it can be read."""
    name = os.environ.get("TZ", "").lstrip(":")
    if not name:
        try:
            name = os.readlink("/etc/localtime").partition("zoneinfo/")[2]
        except OSError:
            return None
    try:
        zoneinfo.ZoneInfo(name)
    except zoneinfo.ZoneInfoNotFoundError, ValueError:
        return None
    return name


def submit(_: argparse.Namespace) -> int:
    client = signed_in()
    name, result = graded()
    if not result["passed"]:
        return 1
    award = {"source": "cli", "ref": name.replace("/", ":"), "amount": XP_PER_EXERCISE}
    if zone := local_zone():
        award["tz"] = zone
    reply = client.request("POST", "/api/xp", award)
    if reply["granted"]:
        print(f"+{reply['granted']} XP. Hoy llevas {reply['total']} de {reply['cap']}.")
    elif reply["reason"] == "ref_today":
        print("Ya ganaste XP por este ejercicio hoy. Vuelve mañana por más.")
    else:
        print(f"Llegaste al tope de {reply['cap']} XP de hoy. Vuelve mañana.")
    return 0


def status(_: argparse.Namespace) -> int:
    client = signed_in()
    streak = client.request("GET", "/api/streak")
    xp = client.request("GET", "/api/xp")
    board = client.request("GET", "/api/board")
    days = lambda n: f"{n} día" if n == 1 else f"{n} días"  # noqa: E731
    print(f"Racha: {days(streak['current'])} (la mejor: {days(streak['longest'])})")
    print("Hoy ya ganaste XP." if streak["today"] else "Hoy todavía no ganas XP.")
    print(f"XP de hoy: {xp['total']} de {xp['cap']}")
    print(f"\nTablero de la semana del {board['weekStart']}:")
    for entry in board["entries"]:
        who = "tú" if entry["you"] else f"amigo {entry['id']}"
        print(f"  {entry['rank']}. {who:<10} {entry['xp']} XP")
    return 0


def parser() -> argparse.ArgumentParser:
    root = argparse.ArgumentParser(
        prog="rising", description="Ejercicios de rising.sh en tu terminal."
    )
    commands = root.add_subparsers(dest="command", required=True)
    one = commands.add_parser("login", help="inicia sesión con el navegador")
    one.add_argument("--url", help=f"el sitio (por defecto {DEFAULT_URL})")
    one.set_defaults(run=login)
    commands.add_parser("logout", help="cierra la sesión y revoca el token").set_defaults(
        run=logout
    )
    one = commands.add_parser("pull", help="escribe un ejercicio en esta carpeta")
    one.add_argument("exercise", help="lección/ejercicio, como p1-quickstart/ghz")
    one.add_argument("--force", action="store_true", help="reemplaza lo que ya existe")
    one.set_defaults(run=pull)
    commands.add_parser("test", help="comprueba tu código").set_defaults(run=test)
    commands.add_parser("submit", help="comprueba tu código y registra el XP").set_defaults(
        run=submit
    )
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
    commands.add_parser("status", help="tu racha, tu XP y el tablero").set_defaults(run=status)
    return root


def main(argv: list[str] | None = None) -> int:
    args = parser().parse_args(argv)
    # `login` waits for minutes: a pipe must see its URL and code at once.
    sys.stdout.reconfigure(line_buffering=True)
    try:
        return int(args.run(args))
    except ApiError as e:
        if e.reason == "token_invalid":
            print(f"error: {e} {SIGN_IN}", file=sys.stderr)
        else:
            print(f"error: {e}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 130
