"""Serve the reader app and a course's data on the learner's machine.

The pages are a Solid app (web/src), built into `app/`. This package only serves it, with the
compiled course and the learner's progress as JSON.
"""

from rising.reader.server import PORT, built, server

__all__ = ["PORT", "built", "server"]
