# Command line

`rising` runs the exercises on the learner's machine. It creates each exercise
as files the learner edits in their own editor, and checks them. The lessons are
read on the site. It is the TypeScript program in [`apps/cli/`](../apps/cli),
compiled to a native binary.

## Install

On Linux or macOS (on Windows, inside WSL):

```sh
curl -fsSL https://learn.rising.sh/install.sh | sh
```

[`install.sh`](../apps/web/public/install.sh) picks the binary for the OS and
CPU (`rising-linux-x64`, `rising-linux-arm64`, `rising-darwin-x64` or
`rising-darwin-arm64` under `dl/`) and puts it in `~/.local/bin`, or in
`$RISING_BIN` when set. It replaces the old binary in one rename, so the same
command installs and updates. When the folder is not on the learner's `PATH`, it
prints the command that adds it for their shell and changes no file itself. The
Linux binaries are static, so they run on any distribution.

Every deploy of learn.rising.sh serves the current build of `rising` under
`dl/`. To install a release instead, set its version:
`curl -fsSL https://learn.rising.sh/install.sh | RISING_VERSION=0.0.1 sh`.
`rising --version` prints the version. `rising` carries no course library. Each
Python course gets its own environment the first time an exercise is checked:
`rising` builds it with [uv](https://docs.astral.sh/uv/) from the lock in the
course's `runtime/` and prints a line while it does
([lessons.md](lessons.md#a-course)). Without uv, it prints the command that
installs it. The Qiskit environment takes a few minutes to download; later
checks reuse it.

From a clone, `mise run build:cli` builds `rising` for this machine into
`apps/cli/dist/rising`.

## The app

`rising` with no command, in a terminal, opens the app. Inside a workspace it
opens that course; elsewhere it lists the courses. A course shows its exercises
on the left and the highlighted one's task on the right. Enter creates the
exercise if it is missing and checks it. The learner works in another terminal
or editor, and the app checks the exercise again each time its folder changes,
as `watch` does, and shows the result under the task.

| Key      | What it does                                  |
| -------- | --------------------------------------------- |
| up, down | Move through the list.                        |
| enter    | Open the course, or start the exercise.       |
| h        | Switch the task and the hints.                |
| tab      | Move the focus between the list and the task. |
| esc      | Go back to the courses.                       |
| q        | Quit.                                         |

Without a terminal, `rising` prints the help. The app and the commands share one
core: it creates, grades and records, and prints nothing. The commands print
what it returns, and the app draws it.

## Commands

| Command                           | What it does                                                |
| --------------------------------- | ----------------------------------------------------------- |
| `rising list`                     | Prints the courses.                                         |
| `rising list <course>`            | Prints every exercise and which are solved.                 |
| `rising pull <course>/<slug>`     | Creates the exercise in the current folder.                 |
| `rising next [<course>]`          | Creates the first unsolved exercise.                        |
| `rising show`, `rising hint`      | Print the statement or the hints.                           |
| `rising test`                     | Checks the exercise and records it as solved.               |
| `rising watch`                    | Checks again after every change, until it passes.           |
| `rising reset [<course>/<slug>]`  | Creates the exercise again, discarding the learner's work.  |
| `rising solution [--give-up]`     | Compares the learner's file with the solution, once solved. |
| `rising report [<course>/<slug>]` | Prints a link that reports a problem with the exercise.     |
| `rising update`                   | Moves the workspace to the course's latest revision.        |
| `rising run [--course <c>]`       | Runs the course's own program, such as its Python.          |
| `rising login`, `logout`, `sync`  | Keep the progress in the learner's account.                 |

`<course>` may be left out inside a workspace.

### Exercises

An exercise is a folder of files the learner owns. `pull` and `next` create it
in the current folder, which becomes the course's workspace: its `.rising.json`
names the course and the pack revision the exercises came from. The marker sits
above the exercise folders, never inside one, because a Git exercise is a
repository whose status the marker would change. `test` checks the exercise of
the folder it runs in against that revision, so it works offline, and prints
each test. A Python exercise runs the exercise's pytest suite in the course's
environment, with a time limit; the suite comes inside the course's pack, so
each revision grades with the tests it was verified with. The environment is
named by the course's `runtime` hash of its lock, so a new lock builds a new one
and removes the old. It is built in a staging folder and renamed into place, so
a half-built environment is never used.

The exit code of `test` is 0 only when the exercise passed. `test --json` prints
the result as JSON instead, for the course authors' check. `watch` repeats the
check after every save; it polls, so it also sees what a git command changes.
`reset` creates the files again and discards the learner's work. `update` moves
the workspace to the newest pack; until then, a new pack of the course changes
nothing for it.

`report` prints a link to a new issue in this repository, filled in by
[`report.ts`](../packages/course/src/report.ts) with the exercise, the course
revision, the version of `rising`, the system and the names of the checks that
do not pass. The learner's files and output stay out of it, and nothing is sent
until the learner submits the issue. Every lesson and exercise page of the site
links to the same form.

### Progress

Progress is kept in the user's state folder. `rising login` signs in with a code
the learner confirms on the site. Signed in, each solve also goes to the
account, where the site shows it. A solve that could not go stays local, and
`rising sync` sends it and brings back what was solved on another machine.
`rising logout` deletes the token.

The local file is the record, so progress works offline and without an account.
Each entry is `local` until the site answers. A 2xx makes it `synced`. A 4xx
other than 401 and 429 makes it `rejected`, because the site does not know that
revision or exercise. A network error, a 429 or a 5xx leaves it `local` for the
next sync. A 401 means the session ended: `rising` deletes the token and tells
the learner to sign in again.

## Courses

The tool ships no course. The first command that names a course, such as
`rising pull git/three-places`, finds the course's live exercise pack in the
catalog at `learn.rising.sh/api/v1/courses` and downloads it into the user's
data folder. The pack holds the exercises and their tests, not the lessons,
which stay on the site. A pack revision never changes once published, so it is
kept and read offline. With nothing installed, `rising list` prints the courses
of the catalog.

| Folder | Linux                   | macOS                                         |
| ------ | ----------------------- | --------------------------------------------- |
| data   | `~/.local/share/rising` | `~/Library/Application Support/rising/data`   |
| state  | `~/.local/state/rising` | `~/Library/Application Support/rising/state`  |
| cache  | `~/.cache/rising`       | `~/Library/Caches/rising`                     |
| config | `~/.config/rising`      | `~/Library/Application Support/rising/config` |

A set `XDG_*_HOME` variable moves its folder on both systems. Two more variables
point `rising` elsewhere:

- `RISING_COURSES` names a folder of unpacked courses, such as the one
  `mise run build:installed` writes from a clone. `rising` reads courses from it
  and never downloads into it. Course authors and every course test use it.
- `RISING_SITE` names another copy of the site to download from, such as a
  preview deploy.

The folder layout is in [lessons.md](lessons.md#a-course) and the exercise
layout in [exercises.md](exercises.md#an-exercise-on-disk).
`mise run test:courses` verifies every course.

## Develop it

The source is plain TypeScript for Node, compiled by
[scriptc](https://github.com/vercel-labs/tui) (`tui build --strict`), which
rejects what it cannot compile ahead of time. A `scriptc-allow` comment names
the finding it accepts on that line. `mise run build:dl` cross-compiles the four
binaries into `apps/web/public/dl/` with zig. scriptc has no Windows target.
oxlint allows `await` in a loop under `apps/cli/src/` and `apps/verify/src/`:
each loop there waits on purpose, for the next device-flow poll, a changed file,
the answer that tells the progress push to stop, or the verifier's next job.

To try a course you are writing, run `mise run build:installed`, set
`RISING_COURSES` to the clone's `.cache/courses` and run `rising` there. Run the
task again after each change: `rising` reads the compiled `course.json`, not the
Markdown.
