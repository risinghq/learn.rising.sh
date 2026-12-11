# Architecture

Everything a learner does runs on their machine. The `rising` tool serves the
lessons, creates the exercises and checks them. A small static site is a
read-only copy of the lessons. No server holds accounts, progress or code.

## Folders

| Folder       | Contents                                                                                     |
| ------------ | -------------------------------------------------------------------------------------------- |
| `courses/`   | One folder per course: lessons, figures, exercises and the test of the course.               |
| `exercises/` | The Python exercises of the Qiskit and physics courses: starter, solution and cases of each. |
| `cli/`       | The `rising` package: commands, lesson reader and the static site builder.                   |
| `qgcheck/`   | The exercise grader: runs a learner's code and returns the result of each case.              |
| `web/`       | The Cloudflare config of the read-only site.                                                 |
| `tests/`     | Tests of the exercises, the grader and the site builder.                                     |
| `stubs/`     | Types of `qiskit` and `qiskit_aer` for mypy.                                                 |

The reader in `cli/src/rising/reader/` keeps one concern per file:

| Part         | Concern                                                                  |
| ------------ | ------------------------------------------------------------------------ |
| `syllabus`   | What a course contains: lessons, steps, exercises, units. No HTML.       |
| `markdown`   | Lesson Markdown to HTML, with math as MathML.                            |
| `view`       | What each page shows (words, progress, links), as data for a template.   |
| `templates/` | The markup, as Jinja templates.                                          |
| `static/`    | The stylesheet and scripts, shared by `rising read` and the public copy. |
| `text.toml`  | Every word the reader shows, by language.                                |
| `server`     | The local HTTP server. `rising.site` writes the same pages as files.     |

The commands in `cli/src/rising/` do the same:

| Part       | Concern                                                                 |
| ---------- | ----------------------------------------------------------------------- |
| `cli`      | Argument parsing and one function per command. No logic of its own.     |
| `course`   | The installed courses, and which exercise a name or a folder refers to. |
| `exercise` | Creating, showing, checking and resetting one exercise.                 |
| `watch`    | Checking again when the exercise's folder changes.                      |
| `progress` | Which exercises are solved. The only code that writes the state file.   |
| `messages` | What the commands print, by language, from `messages.toml`.             |
| `grade`    | Runs a Python exercise's checks and prints the result.                  |

Each part has its own document:

| Part                     | Document                     |
| ------------------------ | ---------------------------- |
| `courses/`               | [lessons.md](lessons.md)     |
| `exercises/`, `qgcheck/` | [exercises.md](exercises.md) |
| `cli/`                   | [cli.md](cli.md)             |

## What runs where

- `rising read <course>` starts a server on `127.0.0.1`. It turns each lesson's
  Markdown into HTML, with formulas as MathML, and serves the figures. It needs
  no network.
- `rising pull`, `next` and `reset` create an exercise in the current folder.
  `rising test` and `watch` check it on the same machine. Python exercises run
  in a separate process through `qgcheck`. Shell exercises run `check.sh` in the
  folder.
- The learner's progress is a file in the user's state folder. Nothing sends it
  anywhere.
- `python -m rising.site` renders the same lessons as static files. That is the
  read-only copy. Its home page lists the courses and the install command.

## The package

`rising` is built with hatch. [`cli/hatch_build.py`](../cli/hatch_build.py)
copies the checks and starters of `exercises/` and each course's `course.toml`,
`exercises/`, `lessons/` and `figures/` into the wheel. A learner needs no clone
of this repository. Build it from a full checkout.

`qgcheck` is a separate package that `rising` depends on. The `web` extra adds
what the Qiskit and physics exercises need: NumPy, Qiskit and Aer.

## The read-only site

`web/` holds the config of a Cloudflare Worker named `duo`. The Worker has no
code. It serves static files from `web/dist`, which `mise run build:site`
writes. The home page and every course index carry
`<meta name="revision" content="COMMIT">`. After a deploy, the CI job checks
that the live pages show the commit it deployed.

The config also holds tombstones for three Durable Object classes of the earlier
accounts-and-runner Worker. They delete the stored counters on the next deploy.
Remove them once a deploy reports them stale.

## Checks

`mise run check` runs lint, types and tests. `test:py` grades every exercise
(the starter fails, the solution passes) and builds the site. `test:courses`
installs `rising` into a fresh environment and runs each course's `test.sh`
through it.
