import subprocess
import tomllib
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
COURSES = sorted(path.parent for path in (ROOT / "courses").glob("*/lessons"))
REVISION = "0123456789abcdef0123456789abcdef01234567"
META = f'<meta name="revision" content="{REVISION}">'


@pytest.fixture(scope="module")
def dist(tmp_path_factory: pytest.TempPathFactory) -> Path:
    out = tmp_path_factory.mktemp("site") / "dist"
    subprocess.run(
        [
            "uv",
            "run",
            "--project",
            "cli",
            "python",
            "-m",
            "rising.site",
            "courses",
            str(out),
            REVISION,
        ],
        cwd=ROOT,
        check=True,
    )
    return out


def test_home_lists_every_course_and_the_install_command(dist: Path) -> None:
    home = (dist / "index.html").read_text(encoding="utf-8")
    assert META in home
    assert "uv tool install" in home
    for course in COURSES:
        assert f'href="/{course.name}/"' in home


def test_every_lesson_becomes_steps_with_the_revision(dist: Path) -> None:
    for course in COURSES:
        for lesson in sorted((course / "lessons").glob("*.md")):
            first = dist / course.name / lesson.stem / "1.html"
            assert META in first.read_text(encoding="utf-8")
        assert META in (dist / course.name / "index.html").read_text(encoding="utf-8")


def test_every_exercise_is_a_step_of_some_lesson(dist: Path) -> None:
    for course in COURSES:
        manifest = tomllib.loads((course / "course.toml").read_text(encoding="utf-8"))
        names = [name for module in manifest["modules"] for name in module["exercises"]]
        pages = "".join(
            page.read_text(encoding="utf-8") for page in (dist / course.name).glob("*/*.html")
        )
        for name in names:
            short = name.split("-", 1)[0]
            assert f'data-ex="{name}"' in pages, f"{course.name}/{short} is in no lesson"


def test_figures_are_copied_next_to_their_course(dist: Path) -> None:
    for figure in sorted((ROOT / "courses").glob("*/figures/*.js")):
        assert (dist / figure.parent.parent.name / "figures" / figure.name).is_file()


def test_the_public_copy_ships_the_reader_assets(dist: Path) -> None:
    assert "--accent" in (dist / "static" / "style.css").read_text(encoding="utf-8")
    assert (dist / "static" / "copy.js").is_file()
    assert (dist / "static" / "live.js").is_file()


def test_exercise_steps_carry_the_command_and_no_status_on_the_public_copy(dist: Path) -> None:
    html = "".join(
        page.read_text(encoding="utf-8")
        for page in (dist / "git" / "01-everyday-git").glob("*.html")
    )
    assert "rising pull git/1.1" in html
    assert 'class="state" data-state' not in html
    assert "/status.json" not in html
