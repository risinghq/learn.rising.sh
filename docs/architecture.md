# Architecture

Everything a learner does runs on their machine. The `rising` tool serves the
lessons, creates the exercises and checks them. A small static site is a
read-only copy of the lessons. No server holds accounts, progress or code.

## Folders

| Folder             | Contents                                                                             |
| ------------------ | ------------------------------------------------------------------------------------ |
| `courses/`         | One folder per course: lessons, figures, exercises and the test of the course.       |
| `packages/course/` | The course compiler: a course folder to `course.json`, its revision and its archive. |
| `cli/`             | The `rising` package: commands and the local server.                                 |
| `qgcheck/`         | The exercise grader: runs a learner's code and returns the result of each case.      |
| `web/`             | The reader app, its public build and the Cloudflare config of the read-only site.    |
| `tests/`           | Tests of the exercises, the grader, the course download and the reader server.       |
| `stubs/`           | Types of `qiskit` and `qiskit_aer` for mypy.                                         |

## Layers

The compiler owns the facts; the app owns every screen and word.

| Layer                    | Concern                                                                                                                                                                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/course/`       | A course folder to data. `syllabus` reads lessons, steps and exercises; `markdown` turns Markdown into HTML with MathML; `compile` writes `course.json`, whose shape `types` owns; `bundle` hashes the learner's files and packs the archive. No markup of the reader. |
| `cli/src/rising/reader/` | The local server: the app, `/api/course`, `/api/status` (solved exercises as server-sent events) and the course figures.                                                                                                                                               |
| `web/src/`               | The Solid app: routes, screens, styles and `words.ts`, every word it shows by language.                                                                                                                                                                                |
| `web/src/entries/`       | One entry per use: `local` (`rising read`), `public` (a course on the site) and `catalog` (the site's home).                                                                                                                                                           |

The same components render both copies. `reader.tsx` is the one place that knows
which copy runs: the local one reads `/api/status` and shows progress; the
public one shows a read-only line and the install command.

The commands in `cli/src/rising/` do the same:

| Part       | Concern                                                                 |
| ---------- | ----------------------------------------------------------------------- |
| `cli`      | Argument parsing and one function per command. No logic of its own.     |
| `course`   | The installed courses, and which exercise a name or a folder refers to. |
| `install`  | Downloading a course from learn.rising.sh, and the list of courses.     |
| `exercise` | Creating, showing, checking and resetting one exercise.                 |
| `watch`    | Checking again when the exercise's folder changes.                      |
| `progress` | Which exercises are solved. The only code that writes the state file.   |
| `messages` | What the commands print, by language, from `messages.toml`.             |
| `grade`    | Runs a Python exercise's checks and prints the result.                  |
| `runtime`  | Builds and finds each Python course's own environment.                  |

Each part has its own document:

| Part                               | Document                     |
| ---------------------------------- | ---------------------------- |
| `courses/`                         | [lessons.md](lessons.md)     |
| `courses/*/exercises/`, `qgcheck/` | [exercises.md](exercises.md) |
| `cli/`                             | [cli.md](cli.md)             |

## What runs where

- `rising read <course>` starts a server on `127.0.0.1` over the installed
  course, whose archive carries its compiled `course.json`. The app it serves
  fetches the course from `/api/course` and follows `/api/status`, so a solved
  exercise shows without a reload. It needs no network.
- `rising pull`, `next` and `reset` create an exercise in the current folder.
  `rising test` and `watch` check it on the same machine. Python exercises run
  in the course's own environment, through `python -m qgcheck`. Shell exercises
  run `check.sh` in the folder.
- The learner's progress is a file in the user's state folder. Nothing sends it
  anywhere.
- `mise run build:site` prerenders the same app as static HTML that hydrates in
  the browser. That is the read-only copy. Its home page lists the courses and
  the install command.

## The package

The wheel holds the tool and no course, so a course changes without a new
release of `rising`. It carries the built app in `rising/reader/app/`, which
`mise run build:reader` writes; run it before you build the wheel. A learner
needs no clone of this repository: `build:site` publishes the wheels under
`learn.rising.sh/dl/`, and the install command names the `rising` one
([lessons.md](lessons.md#the-read-only-site)).

Nothing is released before the architecture settles. Both packages stay at
version 0.0.0, every deploy replaces the wheels, and the install command passes
`--reinstall` so uv fetches the current bytes ([cli.md](cli.md#install)). The
first release, 0.0.1, ends this.

`build:site` also publishes each course as `/courses/<slug>.tar.gz` and lists
them in `/courses/index.json` with their revision
([`build`](../packages/course/src/build.ts)). The archive holds the files a
learner gets (no solution) and `course.json`. The revision is the first 12 hex
digits of a sha256 over those files, so it changes only when they do, and two
builds of one commit give the same bytes. The first command that names a course
downloads it into the user's data folder, and `rising update` downloads every
installed course again ([cli.md](cli.md#courses)).

`rising` does not depend on `qgcheck` or on any course library. It installs
`qgcheck` and the packages a course's `runtime/` lock pins into that course's
environment ([`runtime`](../cli/src/rising/runtime.py)), so a course that does
not use Qiskit never installs it, and a grader release needs no `rising`
release.

## The read-only site

`web/` holds the config of a Cloudflare Worker named `duo`. The Worker has no
code. It serves static files from `web/dist`, which `mise run build:site` writes
([lessons.md](lessons.md#the-read-only-site)). The home page and every course
index carry `<meta name="revision" content="COMMIT">`. After a deploy, the CI
job checks that the live pages show the commit it deployed.

The config also holds tombstones for three Durable Object classes of the earlier
accounts-and-runner Worker. They delete the stored counters on the next deploy.
Remove them once a deploy reports them stale.

## Checks

`mise run check` runs lint, types and tests. `test:ts` compiles every course and
checks its lessons, figures and archive. `test:py` tests `rising` and serves the
built reader. `test:exercises` grades every exercise (the starter fails, the
solution passes) in each course's own environment. `test:courses` installs
`rising` into a fresh environment and runs each course's `test.sh` through it.
