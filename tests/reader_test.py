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

    assert "Next: Commit part of a file" in get("")
    assert json.loads(get("status.json")) == {"solved": ["1.1-three-places"]}
    solved.add("1.2-commit-part-of-a-file")
    assert "1.2-commit-part-of-a-file" in json.loads(get("status.json"))["solved"]
    assert 'data-state="done"' in get("01-everyday-git")
    """
)


def test_the_reader_shows_progress_and_serves_it_live() -> None:
    subprocess.run(
        ["uv", "run", "--project", "cli", "python", "-c", SCENARIO],
        cwd=ROOT,
        check=True,
    )
