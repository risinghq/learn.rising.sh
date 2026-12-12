"""Write each course as the archive `rising` downloads, and the index of them all.

    python -m rising.content.archive COURSES_DIR OUT_DIR

Writes `OUT_DIR/courses/<slug>.tar.gz`, with `course.toml` at its root, and
`OUT_DIR/courses/index.json`. An archive carries what a learner uses: the manifest, the locked
runtime project, the exercises without their solutions, the lessons and the figures. The same tree gives the same
bytes, so an unchanged course keeps its cache entry.
"""

import gzip
import json
import sys
import tarfile
import tomllib
from pathlib import Path

PARTS = ("course.toml", "runtime", "exercises", "lessons", "figures")
# solution.py is for the course's own test; __pycache__ and runtime/.venv come from running it.
SKIP = {"solution.py", "__pycache__", ".venv"}


def members(folder: Path) -> list[Path]:
    found = []
    for part in PARTS:
        top = folder / part
        if top.is_file():
            found.append(top)
        elif top.is_dir():
            found += [
                path
                for path in top.rglob("*")
                if path.is_file() and not SKIP & set(path.relative_to(folder).parts)
            ]
    return sorted(found)


def pack(folder: Path, target: Path) -> None:
    with (
        target.open("wb") as raw,
        gzip.GzipFile(fileobj=raw, mode="wb", mtime=0) as zipped,
        tarfile.open(fileobj=zipped, mode="w", format=tarfile.PAX_FORMAT) as tar,
    ):
        for path in members(folder):
            info = tarfile.TarInfo(path.relative_to(folder).as_posix())
            info.size = path.stat().st_size
            info.mode = 0o755 if path.suffix == ".sh" else 0o644
            with path.open("rb") as body:
                tar.addfile(info, body)


def build(courses: Path, out: Path) -> None:
    (out / "courses").mkdir(parents=True, exist_ok=True)
    index = []
    for manifest in sorted(courses.glob("*/course.toml")):
        data = tomllib.loads(manifest.read_text(encoding="utf-8"))
        slug = manifest.parent.name
        pack(manifest.parent, out / "courses" / f"{slug}.tar.gz")
        index.append({"slug": slug, "title": data["title"], "lang": data["lang"]})
    (out / "courses" / "index.json").write_text(
        json.dumps(index, ensure_ascii=False), encoding="utf-8"
    )


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]))
