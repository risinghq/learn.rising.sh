"""Serve a course on the learner's machine only.

Routes: `/` the course home, `/<lesson>[/<n>]` a step, `/status.json` the solved exercises,
`/figures/<file>` a course figure, `/static/<file>` the reader's stylesheet and scripts.
"""

import json
from collections.abc import Callable
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from importlib import resources
from pathlib import Path

from rising.reader.syllabus import Syllabus
from rising.reader.view import View

PORT = 8137

STATIC = resources.files("rising.reader") / "static"
KINDS = {".css": "text/css", ".js": "text/javascript"}


class Handler(BaseHTTPRequestHandler):
    def __init__(self, *args: object, view: View) -> None:
        self.view = view
        super().__init__(*args)

    def do_GET(self) -> None:
        # Only names found by listing folders are served, so a path never reaches outside them.
        path = self.path.partition("?")[0].strip("/")
        stem, _, number = path.partition("/")
        plan = self.view.syllabus.plan
        figures = {f"figures/{f.name}": f for f in self.view.syllabus.figures}
        assets = {f"static/{f.name}": f for f in STATIC.iterdir()}
        if not path:
            self.reply("text/html", self.view.index())
        elif path == "status.json":
            self.reply("application/json", json.dumps({"solved": sorted(self.view.done())}))
        elif stem in plan and (
            not number or (number.isdigit() and 1 <= int(number) <= len(plan[stem]))
        ):
            self.reply("text/html", self.view.step(stem, int(number or 1)))
        elif path in figures:
            self.reply("text/javascript", figures[path].read_text(encoding="utf-8"))
        elif path in assets:
            kind = KINDS[Path(path).suffix]
            self.reply(kind, assets[path].read_text(encoding="utf-8"))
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
    handler = partial(Handler, view=View(Syllabus(course, title, lang), solved=solved))
    if port is not None:
        return ThreadingHTTPServer(("127.0.0.1", port), handler)
    try:
        return ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    except OSError:
        return ThreadingHTTPServer(("127.0.0.1", 0), handler)
