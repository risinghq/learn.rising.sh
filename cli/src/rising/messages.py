"""The words the command prints. They live in `messages.toml`, one table per language."""

import tomllib
from pathlib import Path

TEXT = tomllib.loads(Path(__file__).with_name("messages.toml").read_text(encoding="utf-8"))


def say(lang: str, key: str, **values: object) -> str:
    return TEXT[lang][key].format(**values)
