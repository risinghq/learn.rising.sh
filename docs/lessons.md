# Courses and lessons

A course is a folder under `courses/`. Its lessons are Markdown pages. Its
exercises are files the learner edits and `rising` checks
([exercises.md](exercises.md)). Every course has the same shape, and every
course is in English.

## A course

```text
courses/<slug>/
  course.toml
  runtime/
  support/
  lessons/<slug>.md
  figures/<name>.js
  art/<name>.webp
  exercises/<slug>/
```

| Path                | Contents                                                                                                                                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `course.toml`       | `title`, `language`, `level` (beginner, intermediate or advanced), `hours` (optional; replaces the estimate of 5 minutes per lesson and 10 per exercise), `tagline`, `summary`, the tools it requires, and the units. |
| `runtime/`          | A Python course's uv project: `pyproject.toml` and `uv.lock`.                                                                                                                                                         |
| `support/`          | Code the exercises share.                                                                                                                                                                                             |
| `lessons/*.md`      | The pages the site shows, in the order the units list them.                                                                                                                                                           |
| `figures/*.js`      | The interactive figures of those pages.                                                                                                                                                                               |
| `art/*.webp`        | The cover and unit pictures of the course page ([Art](#art)).                                                                                                                                                         |
| `exercises/<slug>/` | One exercise ([exercises.md](exercises.md#an-exercise-on-disk)).                                                                                                                                                      |
| `teaching.md`       | The Git course's guide for whoever runs it.                                                                                                                                                                           |

```toml
title = "Computational physics"
language = "python"
tagline = "Simulate motion in Python, from the pendulum to a planet's orbit."
summary = "A hands-on course in computational physics."

# Optional. `role` defaults to "Written by"; `url` must be https.
[[authors]]
name = "Ada Lovelace"
role = "Written by"
url = "https://example.org/ada"

[[units]]
title = "Integrating motion"
summary = "We start by comparing Euler with leapfrog."
lessons = ["euler-leapfrog", "pendulum", "kepler"]
# Optional. Three to five facts the unit's last lesson ends with.
remember = ["Leapfrog keeps the energy bounded; Euler lets it grow."]
```

A `remember` fact is one a learner needs again after the course, in words the
unit already taught. Backticks mark code.

`language` picks the language module: `python`, `julia`, `react`, `shell` or
`design`. Each unit lists its lessons by slug, and that list is the course
order. The build fails when a lesson file is in no unit, a unit names a missing
lesson, an exercise folder is in no lesson, a lesson names a missing exercise,
or a name appears twice ([`syllabus`](../packages/course/src/syllabus.ts)).
`[requires]` names each program the exercises run and the oldest `x.y` version
they work with, such as `git = "2.39"`; `rising` warns when one is missing or
older, and reads the version from `<tool> --version`.

`[verify]` holds the rules the course authors' check
([exercises.md](exercises.md#check-the-exercises)) needs for this course alone.
`[verify.environment]` sets variables for every grade, such as the Git course's
identity and empty configuration. `fingerprint` is a command run in a freshly
created exercise: the check creates the exercise twice and fails when the two
outputs differ. The Git course uses `["git", "rev-parse", "--all"]`, so setup
must give the same hash for every branch, tag and stash each time. `images`
lists Linux container images CI also checks the course in, such as one whose
packages hold the oldest version `[requires]` names. `macos = true` makes a
release wait until the course passes on a Mac. The Git course sets it, and lists
`debian:bookworm`, which ships git 2.39.

A Python course holds `runtime/`, a uv project with `package = false`. Its
`pyproject.toml` names the Python version and the packages the exercises and
lessons import, pytest included, and its `uv.lock` pins every version. The first
`rising test` builds the course's own environment from that lock with uv in the
user's cache, and grades there ([`uv`](../apps/cli/src/languages/uv.ts)). A
changed lock builds a new environment, so a course moves to new packages without
a release of `rising`. `rising run` runs that environment's interpreter with
`support/` on the module path, as the exercises see it. The environment's name
is a hash of every file in `runtime/`.

A Julia course's `runtime/` is a Julia project: `Project.toml` names the
packages and `Manifest.toml` pins them. The first `rising test` instantiates it
in the user's cache, and grading runs with it as `JULIA_PROJECT`
([`julia`](../apps/cli/src/languages/julia.ts)). The Julia version comes from
the learner's own install, so `[requires]` names the Julia the manifest was
resolved on, and `rising` warns on an older one.

A React course's `runtime/` holds `package.json` and `bun.lock`: React, Testing
Library and happy-dom. The first `rising test` installs them in the user's cache
with Bun, and the exercise folder gets a `node_modules` link to that install, so
imports resolve for the tests and the editor
([`react`](../apps/cli/src/languages/react.ts)). The learner needs Bun itself.

Each course locks on its own, so two courses may pin versions that conflict.
After a change to `runtime/pyproject.toml`, run
`uv lock --project courses/<slug>/runtime`. After a change to
`runtime/Project.toml`, run
`julia --project=courses/<slug>/runtime -e 'using Pkg; Pkg.resolve()'`. After a
change to `runtime/package.json`, run `bun install --lockfile-only` in
`courses/<slug>/runtime`.

A course is published as two artifacts. The exercise pack is one archive of
`runtime/`, `support/`, `exercises/` and the compiled `course.json`, without any
`.meta/` folder (only each solution is copied to `solutions/<exercise>/`, which
`rising solution` reads) and with each task and its hints in `course.json`
instead of `readme.md` and `hints.md`; `rising` installs it
([cli.md](cli.md#courses)). The site content is `content.json` with the lessons
and the `figures/` scripts ([`build`](../packages/course/src/build.ts),
[`bundle`](../packages/course/src/bundle.ts)).

## Write a lesson

A lesson is one Markdown file, `lessons/<slug>.md`. The slug is its URL, so it
carries no number. It opens with a title and says what the learner needs.
Formulas are Typst math: `$x^2 + y^2$` inline, and `$$` on its own lines for a
display formula. The build runs the pinned `typst` binary to make MathML, and a
formula Typst rejects fails the build. So does a `$` that opens no formula, such
as `$$` in the middle of a line, and a LaTeX command such as `\ge`; write `\$`
for a dollar sign. The exercise pack gets the same formulas as Unicode text, so
the terminal and `readme.md` show no markup. Spell multi-letter names as strings
(`"error"`) and spaced letters. Code is a fenced block.

- A figure is a `figure` block that holds a name. `figures/<name>.js` is an ES
  module whose default export takes the figure's element and draws into it. The
  build also runs it and puts its first picture in the page, so that picture
  must be the same every time: seed any random numbers. Reach the document
  through `root.ownerDocument`. Use a figure only where moving something
  teaches.
- The reader cuts a lesson at its `##` headings. Each section is one step, a
  short page to read. Keep a section to one idea. The exercises a section names
  follow it, so the learner reads a little, then does a task.
- Sections, exercises and written questions can move to another lesson. Keep the
  heading, the exercise's name or the question's `data-id`, and old links,
  bookmarks, notes and answers follow it. A `data-id` is unique in the course. A
  heading that several lessons share, such as "Going further", is not followed.
- A section names its exercises in an `exercise` block that holds one slug per
  line. The block shows nothing where it stands: its exercises come at the end
  of the section. Name an exercise in the section that teaches it, and only
  there. The exercise step shows the task (`readme.md`), the `rising pull` and
  `rising test` commands, the hints (`hints.md`) and, to a signed-in learner,
  whether it is solved.
- A question sits where the lesson needs its answer, and the learner can answer
  it before the result shows. It always has an answer, because someone who
  learns alone has nobody to ask. A lesson does not end in a list of open
  questions, and the build refuses a section that says `**Think.**`, "Guess
  first" or "Guess before" with no question after it. A question is a
  `<details>` block with a one-line `<summary>`, then a blank line, in one of
  three forms:
  - **Pick:** a numbered list of options, directly followed by
    `<details data-answer="2">`. The number is the right option, and the block
    holds the explanation.
  - **Number:**
    `<details data-kind="number" data-answer="1/8" data-rel="0.01">`. `data-abs`
    and `data-rel` are the absolute and relative error it accepts.
  - **Written:** `<details data-kind="written" data-id="drag">`. It holds the
    reference answer, then a bullet list of the points a good answer makes,
    which the learner ticks.
- A `<details>` without these attributes is a plain reveal, for an aside. Its
  summary says what it holds. "Result" and "Answer" are kept for questions.
- In a course with a runtime, the verifier runs a lesson's code blocks in the
  course's language (`python`, `julia`) in order as one program, and a `text`
  block right after one must hold what it prints. Mark a block `python no-run`
  when it needs an account or a QPU.
- A React lesson makes a playground from consecutive `jsx playground` and
  `css playground` blocks: an editor with one tab per block (`App.jsx`,
  `styles.css`) and a live result beside it. `App.jsx` default-exports the
  component to render and imports only `react` and `react-dom`; the CSS applies
  to the result without an import. The verifier renders every `jsx playground`
  block with the course runtime's React and fails the lesson when one throws.
- Write in plain sentences.

`mise run dev` shows the result on the local site ([The site](#the-site)).

## Art

`art = "cover"` at the top of `course.toml` names `art/cover.webp`, the picture
on the course page and on its card on the home page. `art = "<name>"` on a unit
names that unit's picture, shown beside it on the course page when the course
has more than one unit. Both are optional. The build fails when a named picture
is missing or a picture in `art/` is named nowhere.

Each picture is one object on a transparent background: a square WebP. The cover
is 800×800, since the course page shows it up to 400 px wide. A unit picture is
320×320, since the page shows it up to 152 px wide. The page draws the cover on
a dark indigo field and the card draws it on white, so the object must read on
both.

Every picture shares one style, so a new course looks like the others. Generate
each in Google AI Studio with the Nano Banana 3 model, which returns a 2048×2048
image with a real alpha channel when the prompt asks for one. Open
`https://aistudio.google.com/prompts/new_chat?model=gemini-nano-banana-3` in a
signed-in browser (`cap browser`), type "Create an image:", a sentence that
names the object, then this style, and click Run once the button enables. The
Pro subscription pays, not an API key. Check that the picture holds no text:

> A single object, centred, filling about 80 percent of a square frame. A
> polished 3D render, matte clay and soft frosted glass materials, rounded
> bevelled edges, gentle studio lighting from the top left with a soft rim
> light, subtle ambient occlusion. Colours: indigo (#3d36d6), periwinkle
> (#8f88ff), pale lavender, with one small warm amber accent. The background is
> a fully transparent alpha channel, with no floor, no shadow on the ground, no
> horizon and nothing else in the frame. Square 1:1 image. No text, no letters,
> no numbers, no logos, no people, no hands.

Convert, trimming to the object and leaving a 5 percent margin:

```sh
magick render.png -trim +repage -resize 720x720 -background none -gravity center -extent 800x800 -define webp:method=6 -define webp:alpha-quality=100 -quality 82 art/cover.webp
```

For a unit, use `-resize 288x288` and `-extent 320x320`. Look at the result on
white and on #1c1858: a halo or a missing piece means the generation failed, so
generate again.

## Add a course

1. Create `courses/<slug>/` with `course.toml` and `lessons/`.
2. Add `runtime/` for a Python, Julia or React course, then the exercises, each
   with its tests and `.meta/` solution. A design course needs no runtime.
3. Run `mise run build:cli`, then `bun apps/verify/src/main.ts courses/<slug>`.

The site, `rising` and `mise run test:courses` pick the course up from the
folder.

## The site

The last lesson of a unit ends with the unit's `remember` list. A unit without
one ends with no recap.

`mise run dev` compiles every course into the local bucket and runs the site on
`vite`. A lesson is at `/<course>/<lesson>` and an exercise at
`/<course>/<lesson>/<exercise>`. `mise run publish` makes the working tree's
courses live on learn.rising.sh with no deploy
([architecture.md](architecture.md#the-site)). The pages show the lessons and
run no exercise.
