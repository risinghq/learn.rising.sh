"""Render a course as a path of small steps, and serve it on the learner's machine.

    syllabus   what a course contains: lessons, steps, exercises, units
    markdown   lesson Markdown to HTML, with math as MathML
    view       what each page shows: words, progress and links, as data
    templates  the Jinja environment; the markup lives in `templates/`
    server     the local HTTP server
    static/    the stylesheet and scripts, served by the server and copied by `rising.site`
    text.toml  every word the reader shows, by language

`rising.site` writes the same pages as files for the public copy.
"""

from rising.reader.server import PORT, server
from rising.reader.syllabus import Syllabus
from rising.reader.view import View

__all__ = ["PORT", "Syllabus", "View", "server"]
