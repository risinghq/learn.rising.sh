# Command line

`rising` runs the courses on the learner's machine, with no account. It serves
the lessons in the browser, creates each exercise as files the learner edits in
their own editor, and checks them. It is the Python package in [`cli/`](../cli).
Python exercises are graded with [`qgcheck`](../qgcheck).

## Install

It needs [uv](https://docs.astral.sh/uv/).

```sh
uv tool install --python 3.15 --index https://learn.rising.sh/simple/ "rising[web]"
```

`--python 3.15` makes uv fetch that Python when the machine lacks it; without
it, uv resolves against the default Python and finds no `rising` for it.

learn.rising.sh serves the built wheels of `rising` and `qgcheck` as a package
index. uv takes those two names from it and never from PyPI, and records the
index, so `uv tool upgrade rising` keeps using it. The `web` extra installs the
libraries that grade the Qiskit and physics exercises. The Git course needs none
of them.

A git install does not work: the wheel carries the reader app, which
`mise run build:reader` builds and git does not hold. From a clone, run
`mise run build:reader` and then `uv tool install './cli[web]'`.

Commands print in Spanish, except what a course prints, which follows the
course's language.

## Commands

| Command                        | What it does                                               |
| ------------------------------ | ---------------------------------------------------------- |
| `rising read <course>`         | Serves the lessons on `127.0.0.1` and opens the browser.   |
| `rising list <course>`         | Prints every exercise and which are solved.                |
| `rising pull <course>/<id>`    | Creates the exercise in the current folder.                |
| `rising next <course>`         | Creates the first unsolved exercise.                       |
| `rising show`, `rising hint`   | Print the statement or the hints.                          |
| `rising test`                  | Checks the exercise and records it as solved.              |
| `rising watch`                 | Checks again after every change.                           |
| `rising reset [<course>/<id>]` | Creates the exercise again, discarding the learner's work. |

`<course>` may be left out when only one course is installed.

### read

`rising read <course>` takes `--port` (8137, or a free one when that is taken)
and `--no-browser`. It needs no network: the server turns `$…$` and `$$…$$` into
MathML, and a `figure` code block that holds `<name>` loads `figures/<name>.js`,
which draws into the element `figure-<name>`.

The course home shows a progress bar, a Continue button to the first unsolved
exercise, and the lessons grouped by unit with a solved tally each. A lesson is
a path of steps at `/<lesson>/<n>`: short readings, then its exercises. Every
page polls `/status.json` (`{"solved": [...]}`, read from the file `rising test`
and `rising watch` write) every two seconds, so a step turns solved while the
learner works in the editor. The public copy has no progress and shows no
states.

### Exercises

An exercise is a folder of files the learner owns. `pull` and `next` create it
in the current folder. `test` checks the exercise of the folder it runs in and
prints each check. A Python exercise runs in a separate process with a time
limit. `watch` repeats that after every save. `reset` creates the files again
and discards the learner's work.

Progress is kept in the user's state folder and is never sent anywhere.

## Courses

The folder layout and the two kinds of exercise are in
[lessons.md](lessons.md#a-course). The Git solutions are private.
`GIT_COURSE_SOLUTIONS` points `courses/git/test.sh` at a folder of `<id>.sh`
files; CI unpacks it from the `GIT_COURSE_SOLUTIONS_TGZ` secret.
`mise run test:courses` runs every course's test.

## Develop it

The package builds with hatch. [`cli/hatch_build.py`](../cli/hatch_build.py)
copies every `exercises/*/*/check.py` and `starter.py`, and each course's
`course.toml`, `exercises/`, `lessons/` and `figures/`, into the wheel, so build
it from a full checkout of the repository.
