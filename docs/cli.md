# Command line

`rising` runs the exercises on the learner's machine. It creates each exercise
as files the learner edits in their own editor, and checks them. The lessons are
read on the site. It is the TypeScript program in [`cli/`](../cli), compiled to
a native binary. Python exercises are graded with [`qgcheck`](../qgcheck).

## Install

On Linux or macOS (on Windows, inside WSL):

```sh
curl -fsSL https://learn.rising.sh/install.sh | sh
```

[`install.sh`](../app/public/install.sh) picks the binary for the OS and CPU
(`rising-linux-x64`, `rising-linux-arm64`, `rising-darwin-x64` or
`rising-darwin-arm64` under `dl/`) and puts it in `~/.local/bin`, or in
`$RISING_BIN` when set. It replaces the old binary in one rename, so the same
command installs and updates. It tells the learner when the folder is not on
their `PATH`. The Linux binaries are static, so they run on any distribution.

`rising` has no releases yet: every deploy of learn.rising.sh serves the current
build of `rising` and `qgcheck` under `dl/`. `rising` carries no course library.
Each Python course gets its own environment the first time an exercise is
checked: `rising` builds it with [uv](https://docs.astral.sh/uv/) from the lock
in the course's `runtime/` and prints a line while it does
([lessons.md](lessons.md#a-course)). Without uv, it prints the command that
installs it. The Qiskit environment takes a few minutes to download; later
checks reuse it.

From a clone, `mise run build:cli` builds `rising` for this machine into
`cli/dist/rising`.

`rising` speaks Spanish when the locale (`LC_ALL`, `LC_MESSAGES` or `LANG`)
starts with `es`, and English otherwise. Once it knows the course, it speaks the
course's language.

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

| Command                          | What it does                                               |
| -------------------------------- | ---------------------------------------------------------- |
| `rising list`                    | Prints the courses.                                        |
| `rising list <course>`           | Prints every exercise and which are solved.                |
| `rising pull <course>/<id>`      | Creates the exercise in the current folder.                |
| `rising next [<course>]`         | Creates the first unsolved exercise.                       |
| `rising show`, `rising hint`     | Print the statement or the hints.                          |
| `rising test [--json]`           | Checks the exercise and records it as solved.              |
| `rising watch`                   | Checks again after every change, until it passes.          |
| `rising reset [<course>/<id>]`   | Creates the exercise again, discarding the learner's work. |
| `rising update`                  | Moves the workspace to the course's latest revision.       |
| `rising python [--course <c>]`   | Runs the course environment's Python with the arguments.   |
| `rising login`, `logout`, `sync` | Keep the progress in the learner's account.                |

`<course>` may be left out inside a workspace.

### Exercises

An exercise is a folder of files the learner owns. `pull` and `next` create it
in the current folder, which becomes the course's workspace: its `.rising.json`
names the course and the revision the exercises came from. `test` checks the
exercise of the folder it runs in against that revision, so it works offline,
and prints each check. A Python exercise runs in the course's environment as
`python -m qgcheck FOLDER CODE`, which prints the result as JSON, in a separate
process with a time limit. The grader comes inside the course's archive, in
`graders/qgcheck/`, so each revision grades with the grader it was tested with.
The environment is named by the course's `runtime` hash of its lock, so a new
lock builds a new one and a new grader does not.

`test --json` prints one JSON object instead, which a runner reads: `course`,
`revision` and `exercise`, then the result
[exercises.md](exercises.md#one-result-for-every-kind-of-exercise) defines. A
failure to grade, such as a missing file, is a result with `passed: false` and
the reason in `error`. The exit code is 0 only when the exercise passed. `watch`
repeats that after every save; it polls, so it also sees what a git command
changes. `reset` creates the files again and discards the learner's work.
`update` moves the workspace to the newest revision; until then, a new revision
of the course changes nothing for it.

### Progress

Progress is kept in the user's state folder. `rising login` signs in with a code
the learner confirms on the site. Signed in, each solve also goes to the
account, where the site shows it. A solve that could not go stays local, and
`rising sync` sends it and brings back what was solved on another machine.
`rising logout` deletes the token.

## Courses

The tool ships no course. The first command that names a course, such as
`rising pull qiskit/1.2`, finds the course's live revision in the catalog at
`learn.rising.sh/api/v1/courses` and downloads its archive into the user's data
folder. A revision never changes once published, so it is kept and read offline.
With nothing installed, `rising list` prints the courses of the catalog.

| Folder | Linux                   | macOS                                         |
| ------ | ----------------------- | --------------------------------------------- |
| data   | `~/.local/share/rising` | `~/Library/Application Support/rising/data`   |
| state  | `~/.local/state/rising` | `~/Library/Application Support/rising/state`  |
| cache  | `~/.cache/rising`       | `~/Library/Caches/rising`                     |
| config | `~/.config/rising`      | `~/Library/Application Support/rising/config` |

On Linux the `XDG_*_HOME` variables move them. Two more variables point `rising`
elsewhere:

- `RISING_COURSES` names a folder of unpacked courses, such as the one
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

The source is plain TypeScript for Node, compiled by
[scriptc](https://github.com/vercel-labs/tui) (`tui build --strict`), which
rejects what it cannot compile ahead of time. A `scriptc-allow` comment names
the finding it accepts on that line. `mise run build:dl` cross-compiles the four
binaries into `app/public/dl/` with zig. scriptc has no Windows target. oxlint
allows `await` in a loop under `cli/src/`: each loop there waits on purpose, for
the next device-flow poll, a changed file, or the answer that tells the progress
push to stop.

To try a course you are writing, run `mise run build:installed`, set
`RISING_COURSES` to the clone's `.cache/courses` and run `rising` there. Run the
task again after each change: `rising` reads the compiled `course.json`, not the
Markdown.
