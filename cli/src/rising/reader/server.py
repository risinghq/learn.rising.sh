"""Serve the reader app and one course's data on the learner's machine only.

Routes:

    /api/course        the compiled course (rising.content.compiler)
    /api/status        an event stream: the solved exercises, sent again whenever they change
    /figures/<f>.js    a figure script of the course
    /assets/<file>     the app's scripts and styles
    anything else      the app's index.html, which routes in the browser

The app is the Solid build in `app/`, which `mise run build:reader` writes and the wheel carries.
It holds every word and every page; this server holds none.
"""

import json
import time
from collections.abc import Callable
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from importlib import resources
from importlib.resources.abc import Traversable
from pathlib import Path

from rising.content import compiler

PORT = 8137
APP = resources.files("rising.reader") / "app"
KINDS = {
    ".css": "text/css",
    ".js": "text/javascript",
    ".html": "text/html",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
}
# How often the stream reads progress, and how long it may stay quiet before a keep-alive line.
POLL = 0.5
QUIET = 15.0


def app_files(root: Traversable) -> dict[str, Traversable]:
    """Every file of the app by its URL path, so a request never reaches outside the build."""
    found: dict[str, Traversable] = {}
    pending = [("", root)]
    while pending:
        prefix, folder = pending.pop()
        for item in folder.iterdir():
            path = f"{prefix}{item.name}"
            if item.is_dir():
                pending.append((f"{path}/", item))
            else:
                found[path] = item
    return found


class Handler(BaseHTTPRequestHandler):
    def __init__(
        self,
        *args: object,
        course: bytes,
        figures: dict[str, Path],
        app: dict[str, Traversable],
        solved: Callable[[], set[str]],
    ) -> None:
        self.course, self.figures, self.app, self.solved = course, figures, app, solved
        super().__init__(*args)

    def do_GET(self) -> None:
        path = self.path.partition("?")[0].strip("/")
        if path == "api/course":
            self.reply("application/json", self.course)
        elif path == "api/status":
            self.stream()
        elif path in self.figures:
            self.reply("text/javascript", self.figures[path].read_bytes())
        elif path in self.app and path != "index.html":
            self.reply(
                KINDS.get(Path(path).suffix, "application/octet-stream"),
                self.app[path].read_bytes(),
            )
        else:
            self.reply("text/html", self.app["index.html"].read_bytes())

    def reply(self, kind: str, data: bytes) -> None:
        self.send_response(200)
        self.send_header("Content-Type", f"{kind}; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def stream(self) -> None:
        """Send the solved exercises now and after every change, until the browser goes away."""
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        sent: list[str] | None = None
        quiet = 0.0
        try:
            while True:
                solved = sorted(self.solved())
                if solved != sent:
                    self.wfile.write(f"data: {json.dumps({'solved': solved})}\n\n".encode())
                    sent, quiet = solved, 0.0
                elif quiet >= QUIET:
                    self.wfile.write(b": still here\n\n")
                    quiet = 0.0
                self.wfile.flush()
                time.sleep(POLL)
                quiet += POLL
        except BrokenPipeError, ConnectionResetError:
            return

    def log_message(self, format: str, *args: object) -> None:
        pass


def built() -> bool:
    """Whether this install carries the app. A wheel built without bun has none."""
    return APP.joinpath("index.html").is_file()


def server(folder: Path, port: int | None, solved: Callable[[], set[str]]) -> ThreadingHTTPServer:
    """A server on this machine only. Without a port, PORT if it is free."""
    handler = partial(
        Handler,
        course=json.dumps(compiler.course(folder), ensure_ascii=False).encode(),
        figures={f"figures/{f.name}": f for f in sorted((folder / "figures").glob("*.js"))},
        app=app_files(APP),
        solved=solved,
    )
    if port is not None:
        return ThreadingHTTPServer(("127.0.0.1", port), handler)
    try:
        return ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    except OSError:
        return ThreadingHTTPServer(("127.0.0.1", 0), handler)
