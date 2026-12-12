# Architecture

Everything a learner does runs on their machine. The `rising` tool serves the
lessons, creates the exercises and checks them. The site, learn.rising.sh,
renders the published lessons and serves the course API the tool installs from.
It also keeps accounts and which exercises each learner solved; no server runs a
learner's code yet.

## Folders

| Folder             | Contents                                                                             |
| ------------------ | ------------------------------------------------------------------------------------ |
| `courses/`         | One folder per course: lessons, figures, exercises and the test of the course.       |
| `packages/course/` | The course compiler: a course folder to `course.json`, its revision and its archive. |
| `cli/`             | The `rising` package: commands and the local server.                                 |
| `qgcheck/`         | The exercise grader: runs a learner's code and returns the result of each case.      |
| `app/`             | The Solid app: the site Worker, the local reader build and the publish script.       |
| `tests/`           | Tests of the exercises, the grader, the course download and the reader server.       |
| `stubs/`           | Types of `qiskit` and `qiskit_aer` for mypy.                                         |

## Layers

The compiler owns the facts; the app owns every screen and word.

| Layer                    | Concern                                                                                                                                                                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/course/`       | A course folder to data. `syllabus` reads lessons, steps and exercises; `markdown` turns Markdown into HTML with MathML; `compile` writes `course.json`, whose shape `types` owns; `bundle` hashes the learner's files and packs the archive. No markup of the reader. |
| `cli/src/rising/reader/` | The local server: the app, `/api/course`, `/api/status` (solved exercises as server-sent events) and the course figures.                                                                                                                                               |
| `app/src/`               | The Solid app: screens, styles and `words.ts`, every word it shows by language.                                                                                                                                                                                        |
| `app/src/routes/`        | The site's pages and API, one file per URL. `api/v1/courses` is the course API.                                                                                                                                                                                        |
| `app/src/server/`        | The only code that reads the course bucket (`courses`) and the database (`auth`, `progress`).                                                                                                                                                                          |
| `app/src/entries/local`  | The entry of the local reader (`rising read`), a client-rendered build of the same screens.                                                                                                                                                                            |

The same components render the site and the local reader. `reader.tsx` is the
one place that knows which one runs. Both hand the screens a course outline
(`Outline`: units, lessons and exercise names, no text) and a function that
loads one lesson. The local reader holds the whole course and reads
`/api/status` for progress. The site loads each lesson through a server
function, so a page carries the outline and one lesson whatever the course's
length.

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
- The site renders the same screens in a Cloudflare Worker from the published
  courses. Its home page lists the courses and the install command.

## The package

The wheel holds the tool and no course, so a course changes without a new
release of `rising`. It carries the built app in `rising/reader/app/`, which
`mise run build:reader` writes; run it before you build the wheel. A learner
needs no clone of this repository: `mise run build:wheels` writes the wheels
into `app/public/dl/`, the site serves them under `learn.rising.sh/dl/`, and the
install command names the `rising` one.

Nothing is released before the architecture settles. Both packages stay at
version 0.0.0, every deploy replaces the wheels, and the install command passes
`--reinstall` so uv fetches the current bytes ([cli.md](cli.md#install)). The
first release, 0.0.1, ends this.

The first command that names a course reads the catalog at `/api/v1/courses` and
downloads the live revision's archive into the user's data folder.
`rising update` downloads every installed course again
([cli.md](cli.md#courses)). The archive holds the files a learner gets (no
solution) and `course.json`.

`rising` does not depend on `qgcheck` or on any course library. It installs
`qgcheck` and the packages a course's `runtime/` lock pins into that course's
environment ([`runtime`](../cli/src/rising/runtime.py)), so a course that does
not use Qiskit never installs it, and a grader release needs no `rising`
release.

## The site

`app/cloudflare.config.ts` declares a Cloudflare Worker named `duo` and its R2
bucket of courses. The Worker renders the pages with Solid on the server
(`@solidjs/vite-plugin`, hosted in workerd by `@cloudflare/vite-plugin`, in
`vite` dev and in the build) and serves the course API.

Courses live in the bucket, not in the Worker. Each revision is one folder that
never changes ([`build`](../packages/course/src/build.ts)):

| Key                                   | Contents                                  |
| ------------------------------------- | ----------------------------------------- |
| `courses/<slug>/<rev>/course.json`    | The compiled course the pages read.       |
| `courses/<slug>/<rev>/course.tar.gz`  | The archive `rising` installs.            |
| `courses/<slug>/<rev>/figures/<f>.js` | The lessons' figure scripts.              |
| `courses/index.json`                  | One card per course, naming its live rev. |

The revision is the first 12 hex digits of a sha256 over the files a learner
gets, so it changes only when they do. `mise run publish` uploads the revisions
the bucket lacks, then the index, so readers see the old revisions whole until
the index names the new ones. A new course or a lesson fix goes live without a
Worker deploy.

The course API answers from the bucket:

| Path                                      | Answer                             |
| ----------------------------------------- | ---------------------------------- |
| `GET /api/v1/courses`                     | The cards; cached for a minute.    |
| `GET /api/v1/courses/<slug>/<rev>/<file>` | A revision's file; cached forever. |

### Accounts and progress

The Worker signs people in with [Better Auth](https://better-auth.com) over the
D1 database `learn`, with GitHub or Google. A provider whose client secrets the
Worker lacks is left out, and `/device` offers only the others. Better Auth
answers every path under `/api/auth/` ([`auth`](../app/src/server/auth.ts)).

The terminal signs in with the OAuth device flow. It asks
`/api/auth/device/code` for a code as the client `rising-cli`, the learner
approves it on `/device` in a signed-in browser, and the terminal polls
`/api/auth/device/token` for a session token. It sends that token as
`Authorization: Bearer` on every call.

| Path                           | Answer                                                                 |
| ------------------------------ | ---------------------------------------------------------------------- |
| `POST /api/v1/results`         | Records a solve of `{course, exercise, revision}`; 201 the first time. |
| `GET /api/v1/progress?course=` | The signed-in learner's solves in that course.                         |

A solve names the exercise by its folder name, which every course has whatever
its language, and the revision it was solved in. The server accepts it only when
that revision holds that exercise. The check ran on the learner's machine, so
the row's source is `local`; the runner will write `runner`.

The course pages show the same progress to a signed-in browser. Signing in on
`/device` leaves a session cookie, and `getSolved`
([`progress`](../app/src/lib/progress.ts)) reads the course's solves from it.
The solve comes from the terminal, so a page asks again when its tab becomes
visible, and an exercise page still waiting asks every 10 seconds while it is
visible. A signed-out page shows no status.

Two Workers rate-limit bindings stop floods
([`limits`](../app/src/server/limits.ts)). Sign-in POSTs under `/api/auth/` are
counted per client IP, 60 a minute, except the device token poll, which Better
Auth paces per code. Result posts are counted per learner, 60 a minute. Past a
limit the answer is 429 with `Retry-After: 60`. A binding counts per Cloudflare
location, so it is no exact quota.

`app/migrations/` holds the schema. `node scripts/auth-migration.ts` prints the
next migration when the Better Auth config changes. Migrations only add:
`mise run dev` applies them to the local database and `mise run deploy` to
`learn` before the Worker deploys. Local secrets go in the ignored
`app/.dev.vars` (`BETTER_AUTH_SECRET` and the `GITHUB_*` and `GOOGLE_*` client
values); the deployed ones are Worker secrets.

`mise run deploy` publishes the courses, then deploys the Worker. After a deploy
on master, CI checks that `/api/v1/courses` lists the commit's revisions and
that the pages, an archive and the wheel answer.

The config also holds tombstones for three Durable Object classes of the earlier
accounts-and-runner Worker. They delete the stored counters on the next deploy.
Remove them once a deploy reports them stale.

## Checks

`mise run check` runs lint, types and tests. `test:ts` compiles every course and
checks its lessons, figures and archive. `test:py` tests `rising` and serves the
built reader. `test:exercises` grades every exercise (the starter fails, the
solution passes) in each course's own environment. `test:courses` installs
`rising` into a fresh environment and runs each course's `test.sh` through it.
