# Architecture

Every check a learner runs runs on their machine. The `rising` tool creates the
exercises and checks them. The site, learn.rising.sh, renders the published
lessons and serves the course API the tool downloads from. It also keeps
accounts and which exercises each learner solved. No server runs a learner's
code.

## Folders

| Folder             | Contents                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `courses/`         | One folder per course: lessons, figures, exercises with their tests and solutions.         |
| `packages/course/` | The course compiler: a course folder to its exercise pack and its site content.            |
| `packages/video/`  | The course videos: the shared drawing and motion kit, and one folder of scenes per course. |
| `apps/cli/`        | The `rising` command, in TypeScript, compiled to one native binary per system.             |
| `apps/web/`        | The Solid app: the site Worker, the install script and the publish script.                 |
| `apps/verify/`     | The course authors' check, which drives the built `rising` binary.                         |

## Layers

The compiler owns the facts; the app owns every screen and word.

| Layer                      | Concern                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/course/`         | A course folder to data. `syllabus` reads lessons, steps and exercises; `markdown` turns Markdown into HTML with MathML; `compile` makes the pack manifest (`Pack`) and the site's course (`Course`), whose shapes `types` owns and which imports nothing, so a client takes the types without the compiler's dependencies; `bundle` picks and hashes the learner's files; `build` assembles both artifacts and their bucket folders; `tar` packs the archive and unpacks it, for the CLI too; `layout` names the bucket keys, their URLs and content types, and checks the names that go into them (`isName`), for the publisher, the Worker and the CLI alike; `site` holds the site's origin, the install command and the CLI's OAuth client. `math` sets formulas with Typst, `highlight` colours code fences, `playground` and `git` build the in-lesson playgrounds, `outline` cuts a course to its outline, `page` cuts a lesson into sections and names their anchors, `search` ranks titles and the code words of each section, and `languages` states what every part of the platform knows of a course language. No markup of the reader. |
| `apps/web/src/`            | The Solid app's entry points: the document, the router, the Worker and the middleware.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `apps/web/src/routes/`     | The site's pages and API, one file per URL. `api/v1/courses` is the course API.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `apps/web/src/components/` | The parts the pages share. Each component holds the words it shows.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `apps/web/src/lib/`        | What pages and components share that draws nothing: links and lesson pages (`course`), the course context, progress, the server functions the pages call, the theme.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `apps/web/src/server/`     | The only code that reads the course bucket (`courses`) and the database (`auth`, `progress`, `credentials`), and the rate limits (`limits`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `apps/cli/src/`            | The `rising` command. It reads the pack's `course.json` through the types of `packages/course`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

The screens get a course outline (`Outline`: units, lessons and exercise names,
no text) and a function that loads one lesson, through `CourseContext` in
`lib/course-context.tsx`. The course layout route provides it. The site loads
each lesson through a server function, so a page carries the outline and one
lesson whatever the course's length.

The modules of `apps/cli/src/`:

| Module      | Concern                                                                         |
| ----------- | ------------------------------------------------------------------------------- |
| `main`      | Parses the arguments and calls one command. No logic of its own.                |
| `locate`    | Which course and exercise a command means, from a folder or a name.             |
| `store`     | The catalog and the course packs on this machine; downloads a missing one.      |
| `course`    | Reads a pack's `course.json`, and which exercise a name refers to.              |
| `workspace` | The folder of a learner's exercises and the pack it was made from.              |
| `exercise`  | Creating, showing, checking and resetting one exercise.                         |
| `languages` | One module per course language, and the report readers and runtimes they share. |
| `result`    | The one result every language's grade gives, and how it prints.                 |
| `tools`     | The tools a course's `[requires]` names, and their versions.                    |
| `watch`     | Checking again when the exercise's folder changes.                              |
| `progress`  | Which exercises are solved. The only code that writes the progress files.       |
| `auth`      | The account token, from the device flow.                                        |
| `site`      | Every call to learn.rising.sh.                                                  |
| `dirs`      | Where the data, state, cache and config folders are on each system.             |
| `folder`    | The folder rising runs in, and what to say when it was deleted.                 |
| `run`       | Runs a program with a timeout and collects its output.                          |
| `fail`      | The error a learner can act on, printed alone.                                  |
| `commands`  | The verbs as they print to a terminal: start, check, list, next, update, run.   |
| `session`   | The terminal app's state and the actions that change it.                        |
| `app`       | Draws the session and maps keys to its actions.                                 |
| `notice`    | Side notes: on stderr for a command, on the status line in the app.             |
| `fail`      | An error the learner can act on; `main` prints its message alone.               |
| `run`       | Runs another program without blocking, its output captured.                     |

A language module owns everything `rising` knows about that language: readying
its toolchain, creating an exercise, grading with the language's standard test
framework, and the program `rising run` starts. What only course authors need,
putting a solution or mutant in place and running a lesson's code, lives in the
verifier's [`authoring`](../apps/verify/src/authoring.ts) module, so the
learner's binary carries none of it. The facts more than one part needs live in
the language's descriptor in [`languages`](../packages/course/src/languages.ts):
the solution file's extension, the file a learner edits, the folders a run
writes, the tools mise pins and the system programs it does not, the environment
every grade sets, and the caches CI keeps. A rule that belongs to one course,
such as Git's identity, lives in that course's `[verify]`
([lessons.md](lessons.md#a-course)), not in its language module. Course archives
hold no executable bits: `rising` starts every script through its interpreter.
[`languages`](../apps/cli/src/languages/index.ts) states the language module's
contract, and `exercise` and `commands` call only it. The compiler rejects a
course whose `language` has no descriptor. A new language, such as JavaScript or
a web app, takes three entries: its descriptor, its module in `rising`, and its
entry in the verifier's `authoring`. Its grade reads the test framework's report
with a shared reader, [`junit`](../apps/cli/src/languages/junit.ts) or
[`tap`](../apps/cli/src/languages/tap.ts), when the framework writes one of
those. When it needs a runtime, the course's `runtime/` holds the language's own
lock files, and [`runtimes`](../apps/cli/src/languages/runtimes.ts) builds it
once into the cache. The site does not change.

Each part has its own document:

| Part                                | Document                     |
| ----------------------------------- | ---------------------------- |
| `courses/`                          | [lessons.md](lessons.md)     |
| `courses/*/exercises/`, `languages` | [exercises.md](exercises.md) |
| `apps/cli/`                         | [cli.md](cli.md)             |

## What runs where

- `rising pull`, `next` and `reset` create an exercise in the current folder.
  `rising test` and `watch` check it on the same machine. Python exercises run
  their pytest suite in the course's own environment. Julia exercises run their
  `Test` suite in the course's own project. React exercises run their `bun test`
  suite against the course's own packages. Shell exercises run `test.sh` in the
  folder. Design exercises are Markdown that `rising` itself checks against the
  exercise's rubric, with no external program.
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
Every deploy replaces the binaries under `dl/`, and the install command fetches
those current bytes, so a learner stays on the build that reads the packs the
site serves. A release pins a build: pushing the tag `vX.Y.Z` on master runs the
`release` job, which waits for the macOS check ([Checks](#checks)), refuses a
tag that differs from `VERSION` in
[`apps/cli/src/site.ts`](../apps/cli/src/site.ts), builds the same four binaries
and publishes them with their `SHA256SUMS` as a GitHub release. `RISING_VERSION`
makes `install.sh` fetch one. A build between releases reports the last
release's version.

The first command that names a course reads the catalog at `/api/v1/courses` and
downloads the course's live exercise pack into the user's data folder. A
workspace stays on the pack it was made from until `rising update` moves it
([cli.md](cli.md#exercises)). The pack holds `exercises/`, `support/`,
`runtime/` and its manifest `course.json`, with the tests but no `.meta/`
folder. Each solution sits apart in `solutions/<exercise>/`, and
`rising solution` shows it only after a solve or `--give-up`. The manifest
carries each exercise's title, task and hints in Markdown, which the terminal
renders, so the pack holds no `readme.md` or `hints.md`. Lessons and figures
stay on the site.

The manifest's `format` is `PACK_FORMAT` in `packages/course/src/layout.ts`.
Raise it with any change an older `rising` cannot read. `rising` opens only a
pack of its own format: a newer one asks the learner to reinstall, and an older
one, which only an offline cache can hold, asks them to go online. The site
serves the binary built with its packs, so reinstalling always matches. A format
change also changes the pack's revision, because the revision hashes the
manifest.

`rising` depends on no course library. It installs the packages a course's
`runtime/` lock pins into that course's environment, so a course that does not
use Qiskit never installs it. `course.json` carries `runtime`, a hash of every
file in `runtime/` that names the learner's environment.
[`runtimes`](../apps/cli/src/languages/runtimes.ts) builds each environment in a
staging folder, renames it into `runtimes/<course>/<runtime>` in the cache when
the build finished, and deletes the course's older ones. The language module
supplies the build: `uv sync` for Python, `Pkg.instantiate` for Julia,
`bun install --frozen-lockfile` for React.

## The site

`apps/web/cloudflare.config.ts` declares a Cloudflare Worker named `learn` and
its R2 bucket of courses. The Worker renders the pages with Solid on the server
(`@solidjs/vite-plugin`, hosted in workerd by `@cloudflare/vite-plugin`, in
`vite` dev and in the build) and serves the course API.

Courses live in the bucket, not in the Worker. A course publishes two artifacts,
each in a folder named by its own revision that never changes
([`build`](../packages/course/src/build.ts)):

| Key                                       | Contents                                               |
| ----------------------------------------- | ------------------------------------------------------ |
| `courses/<slug>/<pack>/course.tar.gz`     | The exercise pack `rising` installs.                   |
| `courses/<slug>/<pack>/course.json`       | The pack's manifest, which a solve is checked against. |
| `courses/<slug>/<content>/content.json`   | The compiled lessons the pages read.                   |
| `courses/<slug>/<content>/figures/<f>.js` | The lessons' figure scripts.                           |
| `courses/<slug>/<content>/art/<a>.webp`   | The course's cover and unit pictures.                  |
| `courses/index.json`                      | One card per course, naming its live pack and content. |

A revision is the first 12 hex digits of a sha256 over the artifact's files and
its compiled JSON, so a compiler change republishes and a published folder never
changes. The two are apart so that a lesson fix leaves the learners' workspaces
on their pack, and an exercise fix leaves the pages' caches alone. Pages load a
figure from its content folder, so a cached page never meets a newer figure.

The build also draws each figure once in happy-dom and keeps that picture in the
lesson ([`figures`](../packages/course/src/figures.ts)). A page has its full
height before any figure script loads, so Back lands where the reader left and
nothing moves while the page loads.

`mise run publish` uploads the folders the live index does not name, then the
index, so readers see the old folders whole until the index names the new ones.
A new course or a lesson fix goes live without a Worker deploy.

The bucket also keeps the scripts, styles and fonts of every deployed build,
under `assets/<name>`. A deploy drops the files of the build before it, but an
open tab still loads them, and for a few minutes some requests meet the old
build and some the new one. `mise run deploy:site` copies the new build's files
to the bucket before it deploys, and the Worker reads a file its own build lacks
from there ([`middleware`](../apps/web/src/middleware.ts)). The names hold a
hash of the content, so a copy is never stale.

The course API answers from the bucket:

| Path                                      | Answer                             |
| ----------------------------------------- | ---------------------------------- |
| `GET /api/v1/courses`                     | The cards; cached for a minute.    |
| `GET /api/v1/courses/<slug>/<rev>/<file>` | A revision's file; cached forever. |

### Playgrounds

A lesson's playground ([lessons.md](lessons.md#write-a-lesson)) is a Solid
component with a CodeMirror editor that loads on demand
([`Playground`](../apps/web/src/play/Playground.tsx)). The server draws it at
its final size with the code as plain text, so nothing below it moves when the
editor arrives, and Back lands where the learner left. The learner's code runs
in an iframe with `sandbox="allow-scripts"` and a `srcdoc`, so it has an opaque
origin: it cannot read the site's cookies, storage or pages. A separate
subdomain would add nothing, since it would be the same site. The frame loads
`/play.js`, which `mise run build:play` bundles from
[`runner`](../apps/web/src/play/runner.ts): React in its development build, for
its warnings, and sucrase, which compiles JSX and imports in the browser.

Each run, 500 ms after the last keystroke, puts a new iframe in place of the old
one. The new iframe posts `ready`, the page answers with the files, and the
frame posts back console output and errors
([`protocol`](../apps/web/src/play/protocol.ts)). Replacing the element, rather
than setting a new `srcdoc`, recovers from an endless loop: the browser ends the
old frame's process. Edits are kept in `localStorage` under a hash of the
playground's original code, so a revised lesson starts fresh, and Share copies a
link whose fragment carries them ([`saved`](../apps/web/src/play/saved.ts)).

A Python playground runs Pyodide in a worker
([`python.worker`](../apps/web/src/play/python.worker.ts)). One worker per page
serves every Python playground ([`python`](../apps/web/src/play/python.ts)).
`mise run build:play` bundles it into `/python.js`, and the page starts it from
a `data:` URL, which gives the worker an opaque origin of its own. Code from a
shared link therefore cannot call `/api/v1/*` or the server functions with the
learner's cookies. Stop terminates the worker, which ends a loop that never
yields, and the next run starts Python again.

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
its language, and the pack revision it was solved in. The server accepts it only
when that pack holds that exercise. The check ran on the learner's machine, so
the server trusts the learner's report.

The course pages show the same progress to a signed-in browser. Signing in on
`/device` leaves a session cookie, and
[`progress`](../apps/web/src/lib/progress.ts) reads the course's solves from it.
The same module derives what the pages show from them: the next exercise, the
finished lessons and the count. The solve comes from the terminal, so a page
asks again when its tab becomes visible, and an open exercise still waiting asks
every 10 seconds while it is visible. A signed-out page shows no status.

An exercise lives in one place: inside the lesson section that teaches it. The
sidebar, search and every other link open it there, at `#exercise:NAME`, so the
next page after a lesson is the next lesson. The end of a lesson lists the
exercises the learner has not solved. `/COURSE/LESSON/EXERCISE`, the address an
exercise had when it was a page, redirects to its place.

Two Workers rate-limit bindings stop floods
([`limits`](../apps/web/src/server/limits.ts)). Sign-in POSTs under `/api/auth/`
are counted per client IP, 60 a minute, except the device token poll, which
Better Auth paces per code. Result posts are counted per learner, 60 a minute.
Past a limit the answer is 429 with `Retry-After: 60`. A binding counts per
Cloudflare location, so it is no exact quota.

Bookmarks, notes and written answers are saved in the browser first
([`shelf`](../apps/web/src/lib/shelf.ts)), so a guest can use them. The local
copy sends its changes to the table `saved` a second after an edit and fetches
what other devices sent when a page opens or its tab becomes visible. Each item
carries the time of its last change, and the later change wins on both sides
([`saved`](../apps/web/src/lib/saved.ts)). A deletion is a change with an empty
value, so it reaches the other devices too. Signing in moves what a guest saved
into the account. Signing out sends what is unsent, then removes the account's
copy from the browser.

A saved item keeps the lesson it was saved in, and so does an old link. The
place where it is now is looked up on each read, from the names the outline
lists for every lesson ([`home`](../packages/course/src/home.ts)). A course can
move a section, an exercise or a question without a migration of saved data.

A credential is the one record a learner keeps apart from progress
([`credentials`](../apps/web/src/server/credentials.ts), table `credential`). It
is issued the first time every step of a course is done, dated by the last
solve, and kept after that, so a course that grows does not take it back. Its id
is the public address `/credentials/<id>`, which any visitor can open while the
owner shares it. The owner edits the printed name and the sharing flag on
`/<course>/certificate`. The public page lists the course's unit titles as
skills.

`apps/web/migrations/` holds the schema. `node scripts/auth-migration.ts` prints
the next migration when the Better Auth config changes. `mise run dev` applies
migrations to the local database and `mise run deploy` to `learn` before the
Worker deploys, so the old Worker runs on the new schema for a moment. A
migration therefore only adds, unless the old Worker's failing request is
retried: 0003 drops a column that only result posts write, and the CLI posts an
unsent solve again on its next sync. Local secrets go in the ignored
`apps/web/.dev.vars` (`BETTER_AUTH_SECRET` and the `GITHUB_*` and `GOOGLE_*`
client values); the deployed ones are Worker secrets.

Signed-in pages need a GitHub or Google login, so `mise run dev:fixtures` seeds
the local database with learners in each certificate state (`fx-new`, `fx-half`,
`fx-ready`, `fx-earned`, `fx-private`, `fx-revoked`, `fx-long`) and prints a
signed session cookie for each. It writes the miniflare sqlite file directly,
refuses to run without `--local`, and adds no route or login path to the Worker.
Set a printed cookie in the browser to open the page as that learner.
`mise run test:e2e` signs in the same way, and writes a random
`BETTER_AUTH_SECRET` when `.dev.vars` is missing.

`mise run deploy` publishes the courses, then deploys the Worker. After a deploy
on master, CI checks that `/api/v1/courses` lists the commit's revisions and
that the pages, a pack, a content file, the install script and a binary answer.

`mise run test:live` runs the browser tests against learn.rising.sh, signed in
as test learners. [`live-learners.ts`](../apps/web/scripts/live-learners.ts)
adds them to the live database through `cf`, so it needs that login, and the
Worker gains no route for it. Each has the id `test-<uuid>`, an address under
`example.test` and one ordinary session. The run deletes them with their
sessions when it ends, even when a test fails or Ctrl-C stops it, and fails if a
row is left. It also deletes test learners older than an hour, which a killed
run would leave.

`mise run totals` prints, for each course, its signed-in learners, how many were
active in the last 7 days, the steps finished, the certificates and the pack
downloads, then how often `rising` was installed. `mise run totals git` prints
how many learners finished each step of one course, which shows where they stop.
Both use the same `cf` login and leave test learners out. The pages carry no
tracking script: progress comes from the database and downloads from the
requests Cloudflare logs for the zone. A download counts when its user agent is
`rising` for a pack, or `curl` for the binary `install.sh` fetches, so CI's
check after a deploy calls itself `learn-smoke-check`.

## Checks

`mise run check` runs lint, types, tests and `build:cli`. The build runs the
compiler in strict mode, which fails on a function it can only compile untyped,
so a pull request cannot merge a CLI that the deploy cannot build. `test:ts`
compiles every course and checks its lessons, figures and pack. `test:courses`
builds `rising` and runs [`verify`](../apps/verify/src/verify.ts) on every
course: it grades each exercise's starter, solution and mutants with the built
binary, and runs each lesson's code through `rising run` against the output it
shows. The verifier is a separate app because the course compiler's Markdown
parser does not compile into the binary
([exercises.md](exercises.md#check-the-exercises)).

`mise run test:e2e` drives the site in the installed Chrome.
`E2E_BROWSER=webkit mise run test:e2e` runs the same tests in WebKit, the engine
Safari uses, from Playwright's Docker image. CI runs both. WebKit on Linux is
not an iPhone: it does not show the zoom on a focused field, the keyboard or the
address bar.

CI runs lint, types, `test:ts` and `build:cli` in one job, and `verify` in
course jobs. The picker job builds `rising` once and hands it to the course jobs
as an artifact. The verify ledger
([exercises.md](exercises.md#check-the-exercises)) lives in the Actions cache.
The picker job restores the newest ledger and runs `verify --plan`, which counts
each course's unverified exercises and lessons. It starts one `--shard` job per
30 of them, so a course with many changes is checked across runners in a few
minutes. Each job installs only the tools its course's language pins and keeps
only that language's caches, both read from the language's descriptor. Each
course job restores the same ledger, checks only its shard's unverified units,
and uploads its entries. A record job merges them and saves the next ledger,
even when a course failed, so the passed units are kept. A change to one
exercise checks that exercise. A change to `rising` or to a module `verify`
loads checks everything. The course jobs also cache each course's built Python
environment.

A course's `[verify]` may name Linux container `images` to check it in too
([lessons.md](lessons.md#a-course)). The plan gives each image the same shards
whenever the course has work left on the runner. An image job installs the
programs the language and `[requires]` name with apt. Each image's ledger keys
hold its own program versions, so it checks only what it has not passed. A
deploy waits for all of these and runs when none failed.

The [`macos`](../.github/workflows/macos.yml) workflow checks every course that
sets `macos = true`, in full, with a cross-built `rising` and the system bash. A
release waits for it. Pull requests and deploys do not, because GitHub's Mac
runners can take longer to arrive than the rest of CI takes to finish. After a
change to how a course grades on a Mac, start it with
`gh workflow run macos.yml --ref <branch>`.
