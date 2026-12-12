# Command line

`rising` runs the courses on the learner's machine, with no account. It serves
the lessons in the browser, creates each exercise as files the learner edits in
their own editor, and checks them. It is the Python package in [`cli/`](../cli).
Python exercises are graded with [`qgcheck`](../qgcheck).

## Install

It needs [uv](https://docs.astral.sh/uv/).

```sh
uv tool install --reinstall --python 3.15 https://learn.rising.sh/dl/rising-0.0.0-py3-none-any.whl
```

`--python 3.15` makes uv fetch that Python when the machine lacks it.

`rising` has no releases yet: every deploy of learn.rising.sh serves the current
build of `rising` and `qgcheck` under `dl/`, with version 0.0.0. uv refetches a
wheel URL only with `--reinstall`, and `uv tool upgrade` keeps the old bytes, so
the same command installs and updates. `rising` carries no course library. Each
Python course gets its own environment the first time an exercise is checked:
rising builds it with uv from the lock in the course's `runtime/` and prints a
line while it does ([lessons.md](lessons.md#a-course)). The Qiskit environment
takes a few minutes to download; later checks reuse it.

A git install does not work: the wheel carries the reader app, which
`mise run build:reader` builds and git does not hold. From a clone, run
`mise run build:reader` and then `uv tool install ./cli`. Set `RISING_GRADER` to
the clone's `qgcheck` folder to grade with it instead of the published one.

Commands print in Spanish, except what a course prints, which follows the
course's language.

## Commands

| Command                        | What it does                                               |
| ------------------------------ | ---------------------------------------------------------- |
| `rising read <course>`         | Serves the lessons on `127.0.0.1` and opens the browser.   |
| `rising list`                  | Prints the courses.                                        |
| `rising list <course>`         | Prints every exercise and which are solved.                |
| `rising pull <course>/<id>`    | Creates the exercise in the current folder.                |
| `rising next <course>`         | Creates the first unsolved exercise.                       |
| `rising show`, `rising hint`   | Print the statement or the hints.                          |
| `rising test`                  | Checks the exercise and records it as solved.              |
| `rising watch`                 | Checks again after every change.                           |
| `rising reset [<course>/<id>]` | Creates the exercise again, discarding the learner's work. |
| `rising update`                | Downloads the courses again and rebuilds their envs later. |
| `rising python [--course <c>]` | Runs the course environment's Python with the arguments.   |

`<course>` may be left out when only one course is installed.

### read

`rising read <course>` takes `--port` (8137, or a free one when that is taken)
and `--no-browser`. It needs no network: the server turns `$…$` and `$$…$$` into
MathML, and a `figure` code block that holds `<name>` loads `figures/<name>.js`,
which draws into the element `figure-<name>`.

The course home shows a progress bar, a Continue button to the first unsolved
exercise, and the lessons grouped by unit with a solved tally each. A lesson is
a path of steps at `/<lesson>/<n>`: short readings, then its exercises. Every
page follows `/api/status`, an event stream of the solved exercises read from
the file `rising test` and `rising watch` write, so a step turns solved while
the learner works in the editor. The public copy has no progress and shows no
states.

### Exercises

An exercise is a folder of files the learner owns. `pull` and `next` create it
in the current folder. `test` checks the exercise of the folder it runs in and
prints each check. A Python exercise runs in the course's environment as
`python -m qgcheck FOLDER CODE`, which prints the result as JSON, in a separate
process with a time limit. `watch` repeats that after every save. `reset`
creates the files again and discards the learner's work.

Progress is kept in the user's state folder and is never sent anywhere.

## Courses

The tool ships no course. The first command that names a course, such as
`rising pull qiskit/1.2`, finds the course's live revision in the catalog at
`learn.rising.sh/api/v1/courses` and downloads its archive into the user's data
folder (`~/.local/share/rising/courses` on Linux). With nothing installed,
`rising list` prints the courses of the catalog. `rising update` downloads every
installed course again and replaces it whole; the learner's exercise folders and
progress live elsewhere and stay.

Two variables point `rising` elsewhere:

- `RISING_COURSES` names a folder of installed courses, such as the one
  `mise run build:installed` writes from a clone. `rising` reads courses from it
  and never downloads into it. Course authors and every course test use it.
- `RISING_SITE` names another copy of the site to download from, such as a
  preview deploy.

The folder layout and the two kinds of exercise are in
[lessons.md](lessons.md#a-course). The Git solutions are private.
`GIT_COURSE_SOLUTIONS` points `courses/git/test.sh` at a folder of `<id>.sh`
files; CI unpacks it from the `GIT_COURSE_SOLUTIONS_TGZ` secret.
`mise run test:courses` runs every course's test.

## Develop it

The package builds with hatch and holds no course. To try a course you are
writing, run `mise run build:installed`, set `RISING_COURSES` to the clone's
`.cache/courses` and run `rising` there. Run the task again after each change:
`rising read` serves the compiled `course.json`, not the Markdown.
