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
| `course.toml`            | `title`, `lang` (`en` or `es`), the tools it requires, and the modules in order.        |
| `runtime/`               | A Python course's uv project: `pyproject.toml` and `uv.lock`.                           |
| `lessons/*.md`           | The pages the site shows, in file name order.                                           |
| `figures/*.js`           | The interactive figures of those pages. The Git course has none.                        |
| `exercises/<id>-<name>/` | `readme.md`, `hints.md`, and the files of one of the two kinds of exercise below.       |
| `exercises/lib.sh`       | What the Git course's shell scripts share.                                              |
| `teaching.md`            | The Git course's guide for whoever runs it.                                             |
| `test.sh`                | Checks that every exercise fails and then passes, through a freshly installed `rising`. |

`course.toml` lists the modules, each with a `title` and the `exercises` that
follow its lessons. `[requires]` names each program the exercises run and the
oldest `x.y` version they work with, such as `git = "2.39"`; `rising` warns when
one is missing or older, and reads the version from `<tool> --version`. A course
with Python holds `runtime/`, a uv project with `package = false` whose
`pyproject.toml` names the Python version and the packages its exercises and
lessons import, and whose `uv.lock` pins every version. `rising` installs none
of them itself. The first `rising test` builds the course's own environment from
that lock with uv in the user's cache, adds `qgcheck`, and grades there
([`runtime`](../cli/src/runtime.ts)). A changed lock builds a new environment,
so a course moves to new packages without a release of `rising`. `rising python`
runs that environment's interpreter, which is how `test.sh` runs the lessons'
code.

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
archive ([cli.md](cli.md#courses)). The archive leaves out every `solution.*`
file and `test.sh`.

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
  the hints (`hints.md`) and, to a signed-in learner, whether it is solved. The
  course home groups lessons into the modules of `course.toml`, and its Continue
  button opens the first unsolved exercise.
- In the Python courses, `courses/outputs.py` runs the `python` blocks of a
  lesson in order as one program, and a `text` block right after one must hold
  what it prints. Mark a block `python no-run` when it needs an account or a
  QPU.
- Write the user-facing text in the course's language, in plain sentences.

`mise run dev` shows the result on the local site ([The site](#the-site)).

## Add a course

1. Create `courses/<slug>/` with `course.toml` and `lessons/`.
2. Add the exercises and a `test.sh` like the one of an existing course.
3. Add the test to `test:courses` in `mise.toml`.

The site and `rising` pick the course up from the folder.

## The site

`mise run dev` compiles every course into the local bucket and runs the site on
`vite`. A lesson is at `/<course>/<lesson>` and an exercise at
`/<course>/<lesson>/<exercise>`. `mise run publish` makes the working tree's
courses live on learn.rising.sh with no deploy
([architecture.md](architecture.md#the-site)). The pages show the lessons and
run no exercise.
