import subprocess
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# The reader lives in the cli project, whose environment this suite does not share, so the
# scenario runs there, against a real server.
SCENARIO = textwrap.dedent(
    """
    import json, threading, urllib.request
    from pathlib import Path
    from rising import reader

    solved = {"1.1-three-places"}
    server = reader.server(Path("courses/git"), "Git", "en", 0, lambda: set(solved))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"

    def get(path):
        with urllib.request.urlopen(base + path) as response:
            return response.read().decode()

    home = get("")
    assert "Continue: Commit part of a file" in home
    assert 'value="1"' in home and "1/" in home
    assert json.loads(get("status.json")) == {"solved": ["1.1-three-places"]}
    solved.add("1.2-commit-part-of-a-file")
    assert "1.2-commit-part-of-a-file" in json.loads(get("status.json"))["solved"]

    # The exercise step shows the task, the commands, the hints and its state.
    from rising.reader import Syllabus
    syllabus = Syllabus(Path("courses/git"), "Git", "en")
    number = next(
        i for i, step in enumerate(syllabus.plan["01-everyday-git"], 1) if step.exercise == "1.1-three-places"
    )
    step = get(f"01-everyday-git/{number}")
    assert "rising pull git/1.1" in step and "rising test" in step and "Hints" in step
    assert 'class="panel" data-ex="1.1-three-places" data-state="done"' in step
    assert ">Copy</button>" in step
    assert "Next" in step
    assert get("01-everyday-git") == get("01-everyday-git/1")

    # The page links its stylesheet and scripts, and the server serves them.
    assert 'href="/static/style.css"' in home and 'src="/static/live.js"' in home
    assert "--accent" in get("static/style.css")
    assert "/status.json" in get("static/live.js")
    for bad in ("01-everyday-git/0", "01-everyday-git/999", "nope/1", "01-everyday-git/x"):
        try:
            get(bad)
        except urllib.error.HTTPError as error:
            assert error.code == 404
        else:
            raise AssertionError(bad)
    """
)


def test_the_reader_shows_progress_and_serves_it_live() -> None:
    subprocess.run(
        ["uv", "run", "--project", "cli", "python", "-c", SCENARIO],
        cwd=ROOT,
        check=True,
    )
