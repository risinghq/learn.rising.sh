"""Courses come from learn.rising.sh, apart from the tool.

The site's course API (app/src/routes/api/v1/courses) lists the live card of every course at
`/api/v1/courses`, and serves each revision's archive, with `course.toml` at its root, at
`/api/v1/courses/<slug>/<revision>/course.tar.gz`.
"""

import importlib.metadata
import io
import json
import os
import sys
import tarfile
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from rising.errors import CliError

# RISING_SITE points at another copy of the site, such as a preview deploy or a test server.
SITE = os.environ.get("RISING_SITE", "https://learn.rising.sh")


# Cloudflare answers 403 to urllib's default `Python-urllib` user agent.
AGENT = f"rising/{importlib.metadata.version('rising')}"


def download(path: str) -> bytes:
    request = urllib.request.Request(f"{SITE}/{path}", headers={"User-Agent": AGENT})
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            body: bytes = response.read()
            return body
    except urllib.error.HTTPError as e:
        if e.code == 404:
            raise FileNotFoundError(path) from e
        raise CliError("offline", f"learn.rising.sh respondió {e.code}. Prueba más tarde.") from e
    except OSError as e:
        raise CliError("offline", f"No se pudo llegar a learn.rising.sh: {e}") from e


def catalog() -> list[dict[str, Any]]:
    """Every published course: its slug, title and language."""
    courses: list[dict[str, Any]] = json.loads(download("api/v1/courses"))
    return courses


def fetch(slug: str, home: Path) -> None:
    """Install or replace `home/slug` with the live revision of the published course."""
    card = next((card for card in catalog() if card["slug"] == slug), None)
    if card is None:
        raise CliError("unknown_course", f"{slug}: no hay un curso con ese nombre.")
    print(f"Descargando el curso {slug}…", file=sys.stderr)
    archive = download(f"api/v1/courses/{slug}/{card['revision']}/course.tar.gz")
    home.mkdir(parents=True, exist_ok=True)
    # Unpacked beside its target, so the swap is two renames on one file system.
    with tempfile.TemporaryDirectory(dir=home, prefix=f".{slug}-") as work:
        fresh = Path(work) / slug
        with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as tar:
            tar.extractall(fresh, filter="data")
        target = home / slug
        if target.exists():
            target.rename(Path(work) / "old")
        fresh.rename(target)
