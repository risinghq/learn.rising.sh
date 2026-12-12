import shutil
import threading
from collections.abc import Iterator
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest
from rising import cli, install, runtime
from rising import course as catalog

COURSES = Path("courses").resolve()
QGCHECK = Path("qgcheck").resolve()


class CourseApi(SimpleHTTPRequestHandler):
    """The site's course API over the bucket layout: /api/v1/courses/X reads courses/X."""

    def translate_path(self, path: str) -> str:
        path = path.split("?")[0].removeprefix("/api/v1")
        return super().translate_path("/courses/index.json" if path == "/courses" else path)


@pytest.fixture
def site(site_root: Path) -> Iterator[str]:
    """The course API over the compiled courses, served over HTTP; yields the site's URL."""
    handler = partial(CourseApi, directory=site_root)
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}"
    server.shutdown()
    server.server_close()


@pytest.fixture
def learner(
    site: str, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> Iterator[tuple[Path, Path]]:
    """A learner with nothing installed, in an empty folder; yields it and the data folder."""
    monkeypatch.setattr(install, "SITE", site)
    # The site above serves no package index: the course environment takes this checkout's grader.
    monkeypatch.setattr(runtime, "GRADER", str(QGCHECK))
    monkeypatch.delenv("RISING_COURSES", raising=False)
    monkeypatch.setenv("XDG_DATA_HOME", str(tmp_path / "data"))
    monkeypatch.setenv("XDG_CACHE_HOME", str(tmp_path / "cache"))
    monkeypatch.setenv("XDG_STATE_HOME", str(tmp_path / "state"))
    work = tmp_path / "work"
    work.mkdir()
    monkeypatch.chdir(work)
    catalog.courses.cache_clear()
    yield work, tmp_path / "data" / "rising" / "courses"
    catalog.courses.cache_clear()


def test_a_course_downloads_the_first_time_a_command_names_it(
    learner: tuple[Path, Path], monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    work, data = learner
    assert cli.main(["list"]) == 0
    assert "computational-physics" in capsys.readouterr().out
    assert not data.exists()

    assert cli.main(["pull", "computational-physics/1.1"]) == 0
    installed = data / "computational-physics" / "exercises" / "1.1-leapfrog"
    assert (installed / "check.py").is_file()
    assert not (installed / "solution.py").exists()

    monkeypatch.chdir(work / "1.1-leapfrog")
    assert cli.main(["test"]) == 1
    shutil.copy(COURSES / "computational-physics/exercises/1.1-leapfrog/solution.py", "leapfrog.py")
    assert cli.main(["test"]) == 0


def test_update_replaces_the_installed_copy(learner: tuple[Path, Path]) -> None:
    _, data = learner
    assert cli.main(["list", "git"]) == 0
    readme = data / "git" / "exercises" / "1.1-three-places" / "readme.md"
    readme.write_text("stale", encoding="utf-8")
    assert cli.main(["update"]) == 0
    assert readme.read_text(encoding="utf-8") == (
        COURSES / "git/exercises/1.1-three-places/readme.md"
    ).read_text(encoding="utf-8")
    assert sorted(path.name for path in data.iterdir()) == ["git"]


def test_an_unknown_course_is_an_error(
    learner: tuple[Path, Path], capsys: pytest.CaptureFixture[str]
) -> None:
    assert cli.main(["pull", "nope/1.1"]) == 1
    assert "nope" in capsys.readouterr().err
