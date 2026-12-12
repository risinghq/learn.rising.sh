import json
import re
import tarfile
import threading
import urllib.request
from collections.abc import Iterator
from http.server import ThreadingHTTPServer
from pathlib import Path

import pytest
from rising import reader

COURSE = Path("courses/git")


@pytest.fixture(scope="module")
def installed(site_root: Path, tmp_path_factory: pytest.TempPathFactory) -> Path:
    """The git course as `rising` installs it from its archive."""
    folder = tmp_path_factory.mktemp("git")
    (path,) = (site_root / "courses" / "git").glob("*/course.tar.gz")
    with tarfile.open(path) as archive:
        archive.extractall(folder, filter="data")
    return folder


@pytest.fixture
def solved() -> set[str]:
    return {"1.1-three-places"}


@pytest.fixture
def base(installed: Path, solved: set[str]) -> Iterator[str]:
    """A real reader server over the installed git course and the app `mise run build:reader` built."""
    server: ThreadingHTTPServer = reader.server(installed, 0, lambda: set(solved))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/"
    server.shutdown()
    server.server_close()


def get(url: str) -> bytes:
    with urllib.request.urlopen(url) as response:
        body: bytes = response.read()
        return body


def test_the_course_arrives_as_data(base: str) -> None:
    course = json.loads(get(base + "api/course"))
    assert course["slug"] == "git" and course["lang"] == "en"
    steps = [step for lesson in course["lessons"] for step in lesson["steps"]]
    first = next(step["exercise"] for step in steps if "exercise" in step)
    assert first["name"] == "1.1-three-places" and first["task"]
    assert len(first["hints"]) > 1


def test_progress_streams_now_and_after_a_change(base: str, solved: set[str]) -> None:
    with urllib.request.urlopen(base + "api/status", timeout=5) as stream:

        def event() -> list[str]:
            line = stream.readline()
            while not line.startswith(b"data: "):
                line = stream.readline()
            names: list[str] = json.loads(line[6:])["solved"]
            return names

        assert event() == ["1.1-three-places"]
        solved.add("1.2-commit-part-of-a-file")
        assert event() == ["1.1-three-places", "1.2-commit-part-of-a-file"]


def test_every_page_path_gets_the_app_and_its_assets(base: str) -> None:
    shell = get(base + "01-everyday-git/3").decode()
    assert '<div id="app">' in shell
    for asset in re.findall(r'(?:src|href)="/(assets/[^"]+)"', shell):
        assert get(base + asset)


def test_no_path_reaches_a_course_file_outside_the_figures(base: str) -> None:
    body = get(base + "figures/../course.toml")
    assert body != (COURSE / "course.toml").read_bytes()
