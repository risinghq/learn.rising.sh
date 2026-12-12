# Courses and lessons

A course is a folder under `courses/`. Its lessons are Markdown pages. Its
exercises are files the learner edits and `rising` checks
([exercises.md](exercises.md)). Every course has the same shape.

## A course

```text
courses/<slug>/
  course.toml
  lessons/NN-name.md
  figures/<name>.js
  exercises/<id>-<name>/
  test.sh
```

| Path                     | Contents                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------- |
| `course.toml`            | `title`, `lang` (`en` or `es`), `min_git`, and the modules in order.                    |
| `runtime/`               | A Python course's uv project: `pyproject.toml` and `uv.lock`.                           |
| `lessons/*.md`           | The pages `rising read` serves, in file name order.                                     |
| `figures/*.js`           | The interactive figures of those pages. The Git course has none.                        |
| `exercises/<id>-<name>/` | `readme.md`, `hints.md`, and the files of one of the two kinds of exercise below.       |
| `exercises/lib.sh`       | What the Git course's shell scripts share.                                              |
| `teaching.md`            | The Git course's guide for whoever runs it.                                             |
| `test.sh`                | Checks that every exercise fails and then passes, through a freshly installed `rising`. |

`course.toml` lists the modules, each with a `title` and the `exercises` that
follow its lessons. `min_git` is the oldest Git a shell course works with. A
course with Python holds `runtime/`, a uv project with `package = false` whose
`pyproject.toml` names the Python version and the packages its exercises and
lessons import, and whose `uv.lock` pins every version. `rising` installs none
of them itself. The first `rising test` builds the course's own environment from
that lock with uv in the user's cache, adds `qgcheck`, and grades there
([`runtime`](../cli/src/rising/runtime.py)). A changed lock builds a new
environment, so a course moves to new packages without a release of `rising`.
`rising python` runs that environment's interpreter, which is how `test.sh` runs
the lessons' code.

Each course locks on its own, outside the root workspace, so two courses may pin
versions that conflict. The files are the language's own: a later Julia course
would hold `Project.toml` and `Manifest.toml`, a JavaScript one `package.json`
and `bun.lock`. After a change to `runtime/pyproject.toml`, run
`uv lock --project courses/<slug>/runtime`.

```toml
title = "Física computacional"
lang = "es"

[[modules]]
title = "Osciladores"
exercises = ["1.1-leapfrog", "1.2-euler-roto"]
```

There are two kinds of exercise.

- A shell exercise has `setup.sh TARGET`, which creates it in `TARGET`, and
  `check.sh`, which runs inside it and exits 0 when it is solved. Setup is
  deterministic.
- A Python exercise has `starter.py`, `solution.py` and `check.py`
  ([exercises.md](exercises.md#an-exercise-on-disk)). `pull` copies the starter,
  and `test` grades the learner's file with `qgcheck` and `check.py`.

Every exercise folder holds all it needs, so a course is published as one
archive ([cli.md](cli.md#courses)). The archive leaves out `solution.py` and
`test.sh`.

## Write a lesson

A lesson is one Markdown file. It opens with a title and says what the learner
needs. Formulas are `$…$` and `$$…$$`. Code is a fenced block.

- A figure is a `figure` block that holds a name. `figures/<name>.js` draws into
  the element `figure-<name>`. Use one only where moving something teaches.
- The reader cuts a lesson at its `##` headings. Each section is one step, a
  short page to read. Keep a section to one idea. The exercises of the lesson
  follow as one step each, so the learner reads a little, then does a task.
- A lesson names its exercises in an `exercise` block that holds one id per
  line, as `rising pull` takes it (`1.3` or `03`). The block shows nothing. A
  lesson without a block owns the exercises it mentions as `<course>/<id>`. An
  exercise belongs to the first lesson that names it, and a test fails when a
  lesson names an unknown id, or no lesson names an exercise. The exercise step
  shows the task (`readme.md`), the `rising pull` and `rising test` commands,
  the hints (`hints.md`) and, in `rising read`, whether it is solved. The course
  home groups lessons into the modules of `course.toml`, and its Continue button
  opens the first unsolved exercise.
- In the Python courses, `courses/outputs.py` runs the `python` blocks of a
  lesson in order as one program, and a `text` block right after one must hold
  what it prints. Mark a block `python no-run` when it needs an account or a
  QPU.
- Write the user-facing text in the course's language, in plain sentences.

`rising read <course>` shows the result with no build step.

## Add a course

1. Create `courses/<slug>/` with `course.toml` and `lessons/`.
2. Add the exercises and a `test.sh` like the one of an existing course.
3. Add the test to `test:courses` in `mise.toml`.

The site and the package pick the course up from the folder.

## The read-only site

`mise run build:site` builds the reader app for the public copy into `web/dist`,
then `bun packages/course/src/build.ts COURSES_DIR OUT_DIR` writes
`courses.json`, each `<course>/course.json` with its figures and the course
archives, and `web/scripts/prerender.ts` renders every page to HTML: the home
page with the list of courses and the install command, `<course>/index.html` and
`<course>/<lesson>/<n>.html` (one per step). Cloudflare serves a step at
`<course>/<lesson>/<n>`, without the extension. Every page carries
`<meta name="revision" content="REVISION">`. Last, it builds the `rising` and
`qgcheck` wheels into `dl/`, where the install command and the course
environments fetch them. `mise run deploy` publishes the folder
([architecture.md](architecture.md#the-read-only-site)). The pages show the
lessons and run no exercise.
