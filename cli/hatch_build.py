"""Build hook: ships the web exercises' checks and the terminal courses inside the package.

`rising test` grades with these cases, so they travel with the CLI. The wheel gets them from
../exercises and ../courses. The source distribution carries them under src/rising, and a wheel
built from it finds them there as ordinary package files.
"""

from pathlib import Path

from hatchling.builders.hooks.plugin.interface import BuildHookInterface


class ChecksHook(BuildHookInterface):
    def initialize(self, version: str, build_data: dict) -> None:
        repository = Path(self.root).parent
        exercises, courses = repository / "exercises", repository / "courses"
        if not exercises.is_dir():
            return
        prefix = "src/rising" if self.target_name == "sdist" else "rising"
        include = build_data["force_include"]
        for name in ("check.py", "starter.py"):
            for item in sorted(exercises.glob(f"*/*/{name}")):
                include[str(item)] = f"{prefix}/checks/{item.relative_to(exercises)}"
        for manifest in sorted(courses.glob("*/course.toml")):
            for name in ("course.toml", "exercises", "lessons", "figures"):
                item = manifest.parent / name
                if item.exists():
                    include[str(item)] = f"{prefix}/courses/{item.relative_to(courses)}"
