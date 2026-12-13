# Architecture

Every check a learner runs runs on their machine. The `rising` tool creates the
exercises and checks them. The site, learn.rising.sh, renders the published
lessons and serves the course API the tool downloads from. It also keeps
accounts and which exercises each learner solved; no server runs a learner's
code yet.

## Folders

| Folder             | Contents                                                                              |
| ------------------ | ------------------------------------------------------------------------------------- |
| `courses/`         | One folder per course: lessons, figures, exercises with their tests and solutions.    |
| `packages/course/` | The course compiler: a course folder to `course.json`, its revision and its archive.  |
| `apps/cli/`        | The `rising` command, in TypeScript, compiled to one native binary per system.        |
| `apps/web/`        | The Solid app: the site Worker, the install script and the publish script.            |
| `runner/`          | The grading image of a course runtime, for checks that run off the learner's machine. |

## Layers

The compiler owns the facts; the app owns every screen and word.

| Layer                  | Concern                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/course/`     | A course folder to data. `syllabus` reads lessons, steps and exercises; `markdown` turns Markdown into HTML with MathML; `compile` writes `course.json`, whose shape `types` owns and which imports nothing, so a client takes the types without the compiler's dependencies; `bundle` hashes the learner's files and packs the archive. No markup of the reader. |
| `apps/web/src/`        | The Solid app: screens and styles. Each component holds the words it shows.                                                                                                                                                                                                                                                                                       |
| `apps/web/src/routes/` | The site's pages and API, one file per URL. `api/v1/courses` is the course API.                                                                                                                                                                                                                                                                                   |
| `apps/web/src/server/` | The only code that reads the course bucket (`courses`) and the database (`auth`, `progress`).                                                                                                                                                                                                                                                                     |
| `apps/cli/src/`        | The `rising` command. It reads `course.json` through the types of `packages/course`.                                                                                                                                                                                                                                                                              |

The screens get a course outline (`Outline`: units, lessons and exercise names,
no text) and a function that loads one lesson, through `CourseContext` in
`course-context.tsx`. The course layout route provides it. The site loads each
lesson through a server function, so a page carries the outline and one lesson
whatever the course's length.

The modules of `apps/cli/src/`:

| Module      | Concern                                                                        |
| ----------- | ------------------------------------------------------------------------------ |
| `main`      | Argument parsing and one function per command. No logic of its own.            |
| `store`     | The catalog and the course revisions on this machine; downloads a missing one. |
| `tar`       | Unpacks a course archive.                                                      |
| `course`    | Reads a revision's `course.json`, and which exercise a name refers to.         |
| `workspace` | The folder of a learner's exercises and the revision it was made from.         |
| `exercise`  | Creating, showing, checking and resetting one exercise.                        |
| `languages` | One module per course language; `uv` builds each Python course's environment.  |
| `result`    | The one result every language's grade gives, and how it prints.                |
| `junit`     | Reads the JUnit XML a test framework writes.                                   |
| `verify`    | The course authors' check: every starter fails, solution passes, mutant fails. |
| `tools`     | The tools a course's `[requires]` names, and their versions.                   |
| `watch`     | Checking again when the exercise's folder changes.                             |
| `progress`  | Which exercises are solved. The only code that writes the progress files.      |
| `auth`      | The account token, from the device flow.                                       |
| `site`      | Every call to learn.rising.sh.                                                 |
| `dirs`      | Where the data, state, cache and config folders are on each system.            |
| `commands`  | The verbs as they print to a terminal: start, check, reset, watch, list.       |
| `app`       | The terminal app `rising` opens with no verb.                                  |
| `notice`    | Side notes: on stderr for a command, on the status line in the app.            |
| `fail`      | An error the learner can act on; `main` prints its message alone.              |
| `run`       | Runs another program without blocking, its output captured.                    |

A language module owns everything `rising` knows about that language: readying
its toolchain, creating an exercise, putting a solution or mutant in place,
grading with the language's standard test framework, running a lesson's code,
and any check of its own. [`languages`](../apps/cli/src/languages/index.ts)
states that contract, and `exercise` and `verify` call only it. A new language,
such as Julia or a web app, is one new module there and, when it needs one, a
runtime keyed by a file in the course's `runtime/`. Nothing else in `rising` or
the site changes.

Each part has its own document:

| Part                                | Document                     |
| ----------------------------------- | ---------------------------- |
| `courses/`                          | [lessons.md](lessons.md)     |
| `courses/*/exercises/`, `languages` | [exercises.md](exercises.md) |
| `apps/cli/`                         | [cli.md](cli.md)             |

## What runs where

- `rising pull`, `next` and `reset` create an exercise in the current folder.
  `rising test` and `watch` check it on the same machine. Python exercises run
  their pytest suite in the course's own environment. Shell exercises run
  `test.sh` in the folder.
- The learner's progress is a file in the user's state folder. Signed in, each
  solve also goes to the account
  ([Accounts and progress](#accounts-and-progress)).
- The site renders the lessons in a Cloudflare Worker from the published
  courses. Its home page lists the courses and the install command.

## The binary

`rising` is TypeScript compiled ahead of time by scriptc (`tui build --strict`)
into one native binary of about 3 MB, with no runtime to install.
`mise run build:dl` cross-compiles it with zig for Linux (static, musl) and
macOS, on x64 and arm64, into `apps/web/public/dl/`. The site serves them under
`learn.rising.sh/dl/`, and [`install.sh`](../apps/web/public/install.sh)
downloads the one for the learner's system ([cli.md](cli.md#install)). scriptc
has no Windows target, so Windows learners use WSL, which the shell exercises
need anyway.

The binary holds no course, so a course changes without a new build of `rising`.
Nothing is released before the architecture settles: every deploy replaces the
binaries, and the install command fetches the current bytes. The first release,
0.0.1, ends this.

The first command that names a course reads the catalog at `/api/v1/courses` and
downloads the live revision's archive into the user's data folder. A workspace
stays on the revision it was made from until `rising update` moves it
([cli.md](cli.md#exercises)). The archive holds the files a learner gets, the
tests included, and `course.json`; no `.meta/` folder, so no solution.

`rising` depends on no course library. It installs the packages a course's
`runtime/` lock pins, pytest included, into that course's environment
([`uv`](../apps/cli/src/languages/uv.ts)), so a course that does not use Qiskit
never installs it. `course.json` carries `runtime`, a hash of the lock that
names the learner's environment.

## The site

`apps/web/cloudflare.config.ts` declares a Cloudflare Worker named `duo` and its
R2 bucket of courses. The Worker renders the pages with Solid on the server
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

The revision is the first 12 hex digits of a sha256 over everything the archive
carries: the files a learner gets and the compiled `course.json`. It changes
when either does, so a compiler change republishes every course and a published
folder never changes. `mise run publish` uploads the revisions the bucket lacks,
then the index, so readers see the old revisions whole until the index names the
new ones. A new course or a lesson fix goes live without a Worker deploy.

The course API answers from the bucket:

| Path                                      | Answer                             |
| ----------------------------------------- | ---------------------------------- |
| `GET /api/v1/courses`                     | The cards; cached for a minute.    |
| `GET /api/v1/courses/<slug>/<rev>/<file>` | A revision's file; cached forever. |

### Accounts and progress

The Worker signs people in with [Better Auth](https://better-auth.com) over the
D1 database `learn`, with GitHub or Google. A provider whose client secrets the
Worker lacks is left out, and `/device` offers only the others. Better Auth
answers every path under `/api/auth/`
([`auth`](../apps/web/src/server/auth.ts)).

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
([`progress`](../apps/web/src/lib/progress.ts)) reads the course's solves from
it. The solve comes from the terminal, so a page asks again when its tab becomes
visible, and an exercise page still waiting asks every 10 seconds while it is
visible. A signed-out page shows no status.

Two Workers rate-limit bindings stop floods
([`limits`](../apps/web/src/server/limits.ts)). Sign-in POSTs under `/api/auth/`
are counted per client IP, 60 a minute, except the device token poll, which
Better Auth paces per code. Result posts are counted per learner, 60 a minute.
Past a limit the answer is 429 with `Retry-After: 60`. A binding counts per
Cloudflare location, so it is no exact quota.

`apps/web/migrations/` holds the schema. `node scripts/auth-migration.ts` prints
the next migration when the Better Auth config changes. Migrations only add:
`mise run dev` applies them to the local database and `mise run deploy` to
`learn` before the Worker deploys. Local secrets go in the ignored
`apps/web/.dev.vars` (`BETTER_AUTH_SECRET` and the `GITHUB_*` and `GOOGLE_*`
client values); the deployed ones are Worker secrets.

`mise run deploy` publishes the courses, then deploys the Worker. After a deploy
on master, CI checks that `/api/v1/courses` lists the commit's revisions and
that the pages, an archive, the install script and a binary answer.

The config also holds tombstones for three Durable Object classes of the earlier
accounts-and-runner Worker. They delete the stored counters on the next deploy.
Remove them once a deploy reports them stale.

## The runner

The runner grades an exercise off the learner's machine with the same
`rising test --json` the learner runs. Each course runtime gets one image,
`rising-runner:<slug>-<runtime>`, built by [`image.sh`](../runner/image.sh) from
the course's `runtime/` folder:

- [`python.Dockerfile`](../runner/python.Dockerfile) builds the environment as
  [`uv`](../apps/cli/src/languages/uv.ts) does, from the uv lock, into the cache
  folder where `rising` looks for it, and drops uv. A Julia or Node runtime adds
  its own Dockerfile of the same shape.
- The image holds no course, so it changes only when the lock does. A course
  without a runtime, such as Git, has no image.

A run is offline. [`grade`](../runner/grade) takes the slug, revision and
exercise as arguments and a tar on stdin: `course.tar.gz`, the revision's
archive from the bucket, and `exercise/`, the learner's folder. It unpacks the
archive where `rising` keeps downloaded revisions, writes the workspace marker,
and prints the JSON record. It kills the check after 60 seconds
(`GRADE_SECONDS`). A run starts a fresh container, so one learner's run never
sees another's files.

## Checks

`mise run check` runs lint, types and tests. `test:ts` compiles every course and
checks its lessons, figures and archive. `test:courses` runs
[`verify`](../apps/cli/src/verify.ts) on every course: it grades each exercise's
starter, solution and mutants through the language modules of `rising`, and runs
each lesson's code against the output it shows
([exercises.md](exercises.md#check-the-exercises)).

CI runs lint, types and `test:ts` in one job, and `verify` in one job per
course. A pull request that changes only course folders and Markdown verifies
just the courses it changes. Any other change verifies every course, and so does
master. The Git course also runs on the oldest Git it supports and on macOS with
the system bash. The computational-physics course also runs
`mise run test:runner`, which builds its image with docker and grades each
exercise's starter and solution through it with no network. A deploy waits for
all of these.
