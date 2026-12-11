import subprocess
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


def test_every_lesson_becomes_a_page_with_the_revision(dist: Path) -> None:
    for course in COURSES:
        for lesson in sorted((course / "lessons").glob("*.md")):
            html = (dist / course.name / f"{lesson.stem}.html").read_text(encoding="utf-8")
            assert META in html
        assert META in (dist / course.name / "index.html").read_text(encoding="utf-8")


def test_figures_are_copied_next_to_their_course(dist: Path) -> None:
    for figure in sorted((ROOT / "courses").glob("*/figures/*.js")):
        assert (dist / figure.parent.parent.name / "figures" / figure.name).is_file()


def test_exercise_cards_carry_the_command_and_no_status_on_the_public_copy(dist: Path) -> None:
    html = (dist / "git" / "01-everyday-git.html").read_text(encoding="utf-8")
    assert "rising pull git/1.1" in html
    assert 'class="state"' not in html
    assert "/status.json" not in html
