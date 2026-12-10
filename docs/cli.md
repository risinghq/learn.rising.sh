# Command line

`rising` lets a learner write an exercise in their own editor, grade it on their
own machine and earn XP on the same account the site uses. It is the Python
package in [`cli/`](../cli). It grades with [`qgcheck`](../qgcheck), the grader
the site uses, and talks to the Worker's [routes](accounts.md#command-line).

## Run it

It needs [uv](https://docs.astral.sh/uv/). `uv` fetches the Python the package
needs (3.15 or later) on the first run.

```sh
uvx --from './cli[web]' rising --help
```

From a clone of the repository, `./cli` is the folder. Without a clone, use
`--from 'rising[web] @ git+<repository URL>#subdirectory=cli'`. `uvx` caches the
package: add `--refresh` to get the newest exercises.

The `web` extra installs the libraries that grade the web courses. The terminal
courses need none of them, so `uv tool install` of `./cli` is enough for those.

Commands print in Spanish, except what a terminal course prints, which follows
the course's language. `rising login` uses `https://learn.rising.sh` unless
`--url` or the `RISING_URL` variable names another site. Only `https` is
accepted, except for `localhost`, `127.0.0.1` and `::1`.

## Commands

| Command                           | What it does                                                         |
| --------------------------------- | -------------------------------------------------------------------- |
| `rising login`                    | Prints a URL and a code, waits for the approval and saves the token. |
| `rising logout`                   | Revokes the token on the site and deletes the saved copy.            |
| `rising pull <lesson>/<exercise>` | Writes the exercise into the current folder.                         |
| `rising test`                     | Grades the exercise of the current folder and prints each check.     |
| `rising submit`                   | Grades, and when every check passes, records the XP.                 |
| `rising status`                   | Prints the streak, the XP of today and the weekly board of friends.  |

### login

`rising login` asks the site for a code, prints the page to open and the code it
should show, and polls every 5 seconds. The learner opens the page, signs in
with Google or GitHub if the browser has no session, and presses «Aprobar». The
code lives 10 minutes. A learner who presses «Rechazar» or lets it expire gets
an error and no token.

The token is saved in `credentials.json` in the user's configuration folder
(`~/.config/rising` on Linux, set by `XDG_CONFIG_HOME`), readable only by its
owner. It is good for 90 days ([protection.md](protection.md#cli-tokens)). When
the site rejects it, a command says to run `rising login` again.

### pull

`rising pull p1-quickstart/ghz` writes three files in the current folder:

- `ghz.py`, the starter to edit.
- `enunciado.md`, the statement and the names of the visible checks.
- `.rising.json`, which tells `test` and `submit` which exercise the folder
  holds.

It reads the lesson from the site's static files, so it works without signing
in. It refuses to replace existing files unless `--force` is given. The hints
are not pulled.

### test and submit

Both run the checks of the exercise on the learner's machine, through `qgcheck`,
in a separate process with a 30-second limit. They print each check with ✓ or ✗,
the message of a failed check, and whatever the code printed. `test` exits 0
when every check passes and 1 when not.

The checks ship inside the package, which the site never serves, so a `rising`
older than an exercise says it does not know it. Update `rising` to grade it.

`submit` stops when a check fails. When all pass it posts
[`POST /api/xp`](accounts.md#xp) with `source` `cli`, the `ref`
`lesson:exercise`, an `amount` of 10 and the machine's time zone. The result is
self-reported: the Worker's daily caps bound it and nothing verifies it. The
same exercise earns XP once per UTC day.

## Terminal courses

A terminal course is solved in the learner's shell, not in a file of code. It
lives in `courses/<slug>/`:

| Path                      | Contents                                                            |
| ------------------------- | ------------------------------------------------------------------- |
| `course.toml`             | `title`, `lang` (`en` or `es`), `min_git` and the modules in order. |
| `exercises/<id>-<name>/`  | `readme.md`, `hints.md`, `setup.sh` and `check.sh`.                 |
| `exercises/lib.sh`        | What the scripts share.                                             |
| `modules/`, `teaching.md` | The reading material and the guide for whoever runs the course.     |
| `test.sh`                 | Creates and checks every exercise through the installed `rising`.   |

`setup.sh TARGET` creates the exercise in `TARGET`. `check.sh` runs inside it
and exits 0 when it is solved. The folder's name says which exercise it holds,
so nothing is written into the learner's repository. Setup is deterministic.

| Command                        | What it does                                               |
| ------------------------------ | ---------------------------------------------------------- |
| `rising list <course>`         | Prints every exercise and which are solved.                |
| `rising pull <course>/<id>`    | Creates the exercise in the current folder.                |
| `rising next <course>`         | Creates the first unsolved exercise.                       |
| `rising show`, `rising hint`   | Print the statement or the hints.                          |
| `rising test`                  | Checks the exercise and records it as solved.              |
| `rising watch`                 | Checks again after every change.                           |
| `rising reset [<course>/<id>]` | Creates the exercise again, discarding the learner's work. |

`<course>` may be left out when there is only one terminal course. Progress is
kept in the user's state folder and is not sent to the site: it earns no XP.

The solutions are private. `GIT_COURSE_SOLUTIONS` points `courses/git/test.sh`
at a folder of `<id>.sh` files; CI unpacks it from the
`GIT_COURSE_SOLUTIONS_TGZ` secret. `mise run test:courses` runs the test.

## Develop it

`mise run test:worker` runs the end-to-end test
[`cli.test.ts`](../runner/worker/test/cli.test.ts). It builds the package with
`uv`, starts the Worker in the test harness and drives every command against it.
The test skips itself when `uv` is missing.

The package builds with hatch. [`cli/hatch_build.py`](../cli/hatch_build.py)
copies every `exercises/*/*/check.py` and each terminal course's `course.toml`
and `exercises/` into the wheel, so build it from a full checkout of the
repository.
