# Code exercises

An exercise is code that the learner writes and a test suite checks. The suite
runs on the learner's machine with the language's standard test framework and
needs no network. `rising pull` creates the files, and `rising test` runs the
suite ([cli.md](cli.md)). All text is in English.

## An exercise on disk

An exercise is a folder `courses/<course>/exercises/<slug>/`. The slug names it
in a lesson's `exercise` block and in `rising pull <course>/<slug>`.

A Python exercise:

| File                      | Contents                                                                |
| ------------------------- | ----------------------------------------------------------------------- |
| `readme.md`               | A `#` title, then the statement.                                        |
| `hints.md`                | The hints, one top-level list item each.                                |
| `<module>.py`             | The starter the learner edits. `<module>` is the slug with `_` for `-`. |
| `<module>_test.py`        | The pytest suite.                                                       |
| `.meta/solution.py`       | The reference. It replaces `<module>.py` and passes the suite.          |
| `.meta/mutants/<name>.py` | Wrong programs the suite must fail. At least one.                       |

A Julia exercise:

| File                      | Contents                                                                |
| ------------------------- | ----------------------------------------------------------------------- |
| `readme.md`               | A `#` title, then the statement.                                        |
| `hints.md`                | The hints, one top-level list item each.                                |
| `<module>.jl`             | The starter the learner edits. `<module>` is the slug with `_` for `-`. |
| `<module>_test.jl`        | `@testset` blocks, with no `include` and no `using Test`.               |
| `.meta/solution.jl`       | The reference. It replaces `<module>.jl` and passes the suite.          |
| `.meta/mutants/<name>.jl` | Wrong programs the suite must fail. At least one.                       |

A React exercise:

| File                       | Contents                                                             |
| -------------------------- | -------------------------------------------------------------------- |
| `readme.md`                | A `#` title, then the statement.                                     |
| `hints.md`                 | The hints, one top-level list item each.                             |
| `<slug>.jsx`               | The starter the learner edits. It exports the component.             |
| `<slug>.test.jsx`          | `bun:test` tests with Testing Library, imported from `./<slug>.jsx`. |
| `.meta/solution.jsx`       | The reference. It replaces `<slug>.jsx` and passes the suite.        |
| `.meta/mutants/<name>.jsx` | Wrong programs the suite must fail. At least one.                    |

A shell exercise of the Git course:

| File                | Contents                                                                   |
| ------------------- | -------------------------------------------------------------------------- |
| `readme.md`         | A `#` title, then the statement.                                           |
| `hints.md`          | The hints, one top-level list item each.                                   |
| `setup.sh TARGET`   | Creates the exercise in `TARGET`. It must be deterministic.                |
| `test.sh`           | Runs inside the target and prints TAP: one `ok` or `not ok` line per test. |
| `.meta/solution.sh` | Runs inside the target and solves it.                                      |

A system design exercise:

| File                      | Contents                                                                   |
| ------------------------- | -------------------------------------------------------------------------- |
| `readme.md`               | A `#` title, then the brief.                                               |
| `hints.md`                | The hints, one top-level list item each.                                   |
| `design.md`               | The starter: `##` sections that each hold a `>` prompt, then `## Check`.   |
| `reference.md`            | A worked answer. The learner gets it after passing.                        |
| `.meta/solution.md`       | A filled design with every rubric item ticked.                             |
| `.meta/mutants/<name>.md` | A design with a section left empty or an item left unticked. At least one. |

`## Check` is the rubric: a list of `- [ ] item` lines, each a point a good
design covers, written so the learner can judge their own design against it. Put
the numbers the estimates should reach in the items, such as "My average write
rate is about 40 per second". The check cannot judge prose, so the rubric and
`reference.md` carry the teaching.

Every language follows one contract: `.meta/solution.<ext>` solves the exercise
and each `.meta/mutants/<name>.<ext>` must fail, where `<ext>` is the language's
extension. Every exercise has at least one mutant: name each after the mistake
it makes, so a mutant that passes says which mistake the suite misses. The
language module decides how a file goes in: the Python, Julia, React and design
modules copy it over the starter, the shell module runs it inside the target.

`support/` holds what a course's exercises share: `lib.sh` for the Git course,
Python modules for the others, such as the Numba course's `speedup.py`. The
Python module puts it on `PYTHONPATH`. A React course's `support/setup.js` is
preloaded before every suite: it registers happy-dom as the DOM and unmounts
each test's render after it.

`.meta/` is never published, so the solutions stay in the repository, which is
public. The learner sees the test suite: it states what the code must do.

## Fix it exercises

A fix exercise starts from code that runs and has a bug. The learner reads it,
finds the bug and fixes it. The starter is a copy of the solution with one wrong
line and no placeholder to fill. A test whose message shows the bug's effect
sends the learner to the right place.

## Write the tests

```python
from pytest import approx

from fix_euler import euler


def test_one_step():
    got = euler(1.0, 1.0, 0.1, 1)
    assert got == approx((1.1, 0.9), abs=1e-9), (
        f"With x = 1.0, v = 1.0, dt = 0.1 and steps = 1, euler returns {got!r}."
    )
```

- The function name is the test's title: `test_one_step` shows as `one step`.
- The `assert` message is the line the learner sees under a failed test. It
  names the input and what the learner's code returned.
- An exception other than `AssertionError` shows as the exception's own line. An
  import error in the learner's module shows once, as the run's error.
- Compare states, not circuit text. For sampling, use a fixed seed and a
  tolerance of at least four standard deviations.
- A prediction exercise leaves the prediction empty in the starter. The test
  compares it with what the learner's circuit computes, and another test checks
  that the lesson's circuit is unchanged.
- An exercise that draws returns the figure or the axes, and the test reads what
  is behind it, such as `axes.patches` and the axis labels, not pixels. The
  Python module sets `MPLBACKEND=Agg`.
- An exercise about speed times the learner's function against a plain Python
  reference in the same test, never against a clock, so a slow machine slows
  both. The Numba course's `support/speedup.py` does this: one untimed call
  leaves out the compile, then the two run in pairs and the median ratio of the
  pairs is the grade. The ratio of their best runs let an unchanged starter pass
  on a busy machine. Set the threshold to about a third of the ratio the
  solution measures, which leaves room for slow CI runners. Where that margin
  allows, keep it above what vectorised NumPy reaches, so the exercise grades
  the compiled loop.

A Julia suite has no test functions and `@test` takes no message, so the
`@testset` title is the test's title, and it names the case:
`"x² from 0 to 1 with 4 intervals"`. A failed `@test` shows its expression and
the values it got, such as
`trapezoid((x->x ^ 2), 0, 1, 4) ≈ 0.34375, got 0.46875 ≈ 0.34375`. Write the
comparison with the call on the left, so that line names the input. `@inferred`
and `@allocated` test that code is fast without timing it.

A React suite renders the component and acts as a user, through roles, labels
and text, never through the component's internals:

```jsx
test("one click adds 3", async () => {
  const user = userEvent.setup();
  render(<Score />);
  await user.click(screen.getByRole("button", { name: "+3" }));
  expect(score()).toBe("3");
});
```

- The test's name is its title. Use top-level `test` with no `describe`.
- A failed `expect(...).toBe(...)` shows as `expected "3", received "1"`, so
  compare text or values, which read well in that line. Another error shows as
  its type and first line.
- A file that does not parse stops the run with Bun's own error.
- A key warning is a `console.error` that React prints once per component, so a
  test that checks for it spies on `console.error` for the whole file and never
  clears the spy.

## Content rules

1. **Hints go in this order: idea, place, shape.** First they say which idea to
   use, then where in the code it goes, and last the shape of the line, with
   blanks. None contains the solved line: that is `.meta/solution.py`.
2. **A failure message names the input and what the code returned.** For
   example, `With n = 7 the counts are ['0000000', '0000011'].` The learner
   reproduces the failure from that input.
3. **A hard statement names each argument and the trap, or follows a solved
   case.** The statement says what the function receives and returns, and warns
   of the error the tests detect, or includes a worked example with values.

## One result for every language

`rising test` shows every language's result in one shape
([`result`](../apps/cli/src/result.ts)): `passed`, `tests` (each with `name`,
`passed` and `message`), the `stdout` the work printed and the `error` that
stopped it.

- [`python`](../apps/cli/src/languages/python.ts) runs
  `python -m pytest <module>_test.py --junitxml=FILE` in the course's
  environment, with the learner's directory as the working directory and on
  `PYTHONPATH`. [`junit`](../apps/cli/src/languages/junit.ts) reads the report.
  It reads only the reports pytest and Bun write, so it parses the attributes
  and the few entities they escape without an XML library. A run passes when
  pytest exits 0 and ran at least one test.
- [`julia`](../apps/cli/src/languages/julia.ts) loads the learner's file into a
  fresh module and runs the suite inside one `@testset` of its own type, which
  writes TAP to a report file: one line per top-level testset or bare `@test`,
  with the first failure under it. The learner's prints cannot forge a result,
  because they go to `stdout`, not the report. A file that does not load stops
  the run with Julia's own error. A run passes when Julia exits 0 and ran at
  least one test.
- [`react`](../apps/cli/src/languages/react.ts) copies the learner's files and
  the suite into a scratch folder and runs
  `bun --no-install test --reporter=junit` there, with `NODE_ENV=test` so React
  loads the build that has `act`. `bun test` ignores `NODE_PATH`, so the folder
  gets a `node_modules` link to the course's installed runtime, and so does the
  learner's directory, for the editor. A file that does not parse writes no
  report; its error comes from Bun's "Unhandled error between tests" block. A
  run passes when Bun exits 0 and ran at least one test.
- [`shell`](../apps/cli/src/languages/shell.ts) runs `test.sh` and reads its TAP
  lines. Other lines become `stdout`, and the exit code gives `passed`.
- [`design`](../apps/cli/src/languages/design.ts) reads the learner's
  `design.md` against the exercise's starter, with no external program. Each
  starter section is one test, which passes when the learner's section holds a
  line that is neither blank nor a `>` prompt. Each `## Check` item is one test,
  which passes when the learner ticked it. `pull` leaves `reference.md` out; a
  run that passes copies it into the folder, once, so `watch` does not see a
  change and run again.

[`tap`](../apps/cli/src/languages/tap.ts) reads TAP for both: a `#` line after a
failed test is its message, and one after `Bail out!` belongs to the error. A
module for a new language runs that language's standard test framework and reads
its JUnit or TAP output into the same result. The course's `language` in
`course.toml` picks the module.

Grading does not isolate the exercise from the machine. It runs the learner's
own code on the learner's own machine, so it needs no sandbox.

## Check the exercises

```sh
mise run test:courses
mise run build:cli && bun apps/verify/src/main.ts courses/git
```

[`verify`](../apps/verify/src/verify.ts) drives the built `rising` binary, the
one learners download, in parallel. It installs the course into a scratch
`RISING_COURSES` folder. For each check it runs `rising pull` in a scratch home
with its own `XDG_STATE_HOME`, `XDG_CONFIG_HOME` and `XDG_DATA_HOME`, puts the
solution or mutant from `.meta/` in place, and reads `rising test --json`. The
uv cache is shared, so a course's environment builds once. `--rising PATH`
checks another binary. It checks that:

1. The starter fails.
2. The solution passes, with at least one test.
3. Every mutant fails.
4. Setup is reproducible, for a course whose `[verify]` names a `fingerprint`
   ([lessons.md](lessons.md#a-course)).
5. Every lesson's code prints what its `text` blocks show, for a language that
   runs lesson code ([lessons.md](lessons.md#write-a-lesson)).

It prints one `ok` or `BAD` line per check, with the seconds it took, and exits
1 on any `BAD`.

A ledger in `~/.cache/rising/verified` (`~/Library/Caches/rising/verified` on
macOS) holds one empty file per exercise or lesson that passed. Its name hashes
everything the result depends on: the unit's own files, the course's `runtime`
and `support` folders, the `rising` binary, the modules `verify` loads with
their dependencies, the course's `[verify]` rules, the versions of the programs
the grade runs, and the platform. Those programs are the ones the language's
descriptor in [`languages`](../packages/course/src/languages.ts) names, pinned
or not (python and uv for Python, julia for Julia, bun for React, bash for
shell), and each one the course's `[requires]` names (git for the Git course). A
change to `mise.toml` or `bun.lock` that moves none of these leaves the ledger
valid. `verify` skips a unit whose hash is in the ledger and records a unit when
all its checks pass, so a second run checks only what changed.

| Flag            | Effect                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `--all`         | Check every unit, whatever the ledger holds.                                                                                |
| `--plan`        | Print CI's course jobs as JSON: a shard per 30 units the ledger lacks, with the language's tools and caches; check nothing. |
| `--ledger DIR`  | Keep the ledger in `DIR`.                                                                                                   |
| `--shard I/N`   | Check only every Nth unit of each course, starting at the Ith.                                                              |
| `--rising PATH` | Check with this `rising` binary instead of `apps/cli/dist/rising`.                                                          |
