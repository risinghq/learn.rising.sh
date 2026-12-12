# Code exercises

An exercise is code that the learner writes and a grader checks. The grader,
`qgcheck`, runs on the learner's machine and needs no network. `rising` creates
the files, and `rising test` runs the grader ([cli.md](cli.md)).

Text the learner sees (statements, hints, case names and failure messages) is in
the course's language. The examples below are in Spanish, like the Qiskit and
physics courses.

## An exercise on disk

A Python exercise is a folder `courses/<course>/exercises/<id>-<name>/`.

| File          | Contents                                             |
| ------------- | ---------------------------------------------------- |
| `readme.md`   | The statement.                                       |
| `hints.md`    | The hints, one `##` section each.                    |
| `starter.py`  | The code the learner gets when the exercise is made. |
| `solution.py` | The reference. It must pass every case.              |
| `check.py`    | The cases. Each `test_*` function is a case.         |

The numbers of `@hint(n)` index the hints of `hints.md`, starting at 1. Tests
name an exercise `<course>/<id>-<name>`, such as `qiskit/1.2-ghz`.

Shell exercises of the Git course have no `check.py`: they use `setup.sh` and
`check.sh` ([lessons.md](lessons.md#a-course)).

## Fix it exercises

A fix exercise starts from code that runs and has a bug, not from an empty
starter. The learner reads it, finds the bug and fixes it. `starter.py` is the
broken program: a copy of `solution.py` with one wrong line, and no `✏️`
placeholder to fill. A bug that shows in the output of a visible case sends the
learner to the right place, and a hidden case catches the fix that only hides
that output.

## Write `check.py`

```python
from qgcheck import counts, learner, visible


@visible("n = 2, 3 y 4")
def test_small():
    for n in (2, 3, 4):
        got = sorted(counts(learner.ghz(n)))
        assert got == ["0" * n, "1" * n], f"Con n = {n} salen {got}."


def test_larger():  # no @visible: the case is hidden
    for n in (5, 7):
        got = sorted(counts(learner.ghz(n)))
        assert got == ["0" * n, "1" * n], f"Con n = {n} salen {got}."
```

- The `assert` message is the error text the learner sees. A hidden case shows
  as `caso oculto 1`, `caso oculto 2`… with its message. What it must say is set
  by the [content rules](#content-rules).
- `@hint(n)` links a case, visible or hidden, to hint `n` of `hints.md` (the
  first is 1). If the case fails, the learner sees that hint next to it. A hint
  number past the last hint is an error.
- `learner.<name>` returns what the learner's code defined. If it did not define
  it, the case fails with "Falta definir `<name>` en tu código.". It is read
  inside the case, not when importing `check.py`: the grader imports the file to
  read the cases and `learner` does not yet have any learner's code.
- The learner's code runs in another process and only data reaches the cases:
  numbers, strings, lists, tuples, dictionaries with string keys, `bytes`, NumPy
  arrays, `Statevector`, `Operator`, `SparsePauliOp` and `QuantumCircuit`. A
  value of another type fails with "`<name>` contiene un valor de tipo `<Type>`
  que no se puede comprobar.". A case that needs to pass a class, a
  `PassManager` or a `Target`, or to read some axes, does it in a function of
  `check.py` with `@inside`: it runs in the learner's process, reads `learner`
  from there and receives and returns data.

  ```python
  from qgcheck import inside, learner, visible


  @inside
  def swaps_left(circuit):
      return PassManager([learner.SwapACx()]).run(circuit).count_ops().get("swap", 0)


  @visible("ningún swap")
  def test_no_swap():
      assert swaps_left(circuit_with_swaps()) == 0, "Todavía quedan swaps."
  ```

  The learner can alter what runs in their process, so an `@inside` function
  only obtains data: the comparison with the expected value and the `assert` go
  outside it.

- Any exception other than `AssertionError` in a case fails with "Tu código
  lanzó `<Type>`: `<message>`". If the case had called a function of the
  learner, it adds "Pasó al usar `ghz(7)`." with that last call, so a hidden
  case says which input it failed with even if the `assert` was never reached.
  The `qgcheck` helpers fail the same way: `counts` with no measurements gives
  "El circuito no mide ningún qubit… Pasó al usar `ghz(7)`.".
- Compare states, not circuit text: `state(circuit).equiv(...)` removes the
  final measurements. For sampling, use a fixed seed and a tolerance of at least
  four standard deviations.
- A prediction exercise leaves `prediccion` with no value (`None` or `""`) in
  the starter code. The visible case compares the bet with what the learner's
  circuit computes, not with a constant, and a hidden case checks that the
  lesson's circuit is unchanged, so the learner cannot be right by changing the
  circuit.
- An exercise that draws returns the figure or the axes, and the case reads what
  is behind it (for example `axes.patches` and the axis labels), not pixels. The
  grader runs with `MPLBACKEND=Agg`.

The helpers in [`qgcheck/__init__.py`](../qgcheck/__init__.py) import Qiskit
only when called:

| Helper                         | Returns                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `counts(circuit)`              | Counts of the first classical register with `StatevectorSampler`.                                     |
| `aer_counts(circuit)`          | The same with Aer's `SamplerV2`, for circuits with control flow.                                      |
| `gates(circuit)`               | `Counter` of operation names, including those inside `if_test` and `while_loop`.                      |
| `state(circuit)`               | `Statevector` of the circuit without its final measurements.                                          |
| `unsupported(circuit, target)` | List of the instructions the `Target` does not allow where they are, such as `['cz en 0-2']`.         |
| `operator(circuit)`            | `Operator` over the virtual qubits: applies the layout of a transpiled circuit, even a 156-qubit one. |

## Content rules

These rules hold for each exercise.

1. **Hints go in this order: idea, place, shape.** First they say which idea to
   use, then in which part of the code it goes and last the shape of the line,
   with blanks. None contains the solved line: that is `solution.py`.
2. **A hidden case message names the input that failed and what the learner's
   code returned, and never the expected value.** For example,
   `Con n = 7 salen ['0000000', '0000011'].` The learner reproduces the failure
   with that input without reading the answer. A message that shows the expected
   value leaves the hidden case with no effect.
3. **A level 3 statement names each argument and the trap, or follows a solved
   case.** A learner who creates code cannot guess the order of the arguments or
   what the grader measures. The statement says what the function receives and
   returns, and warns of the error that the hidden case does detect, or includes
   a worked example with values.

## Grade code

```python
from qgcheck import grade

grade(Path("courses/qiskit/exercises/1.2-ghz"), code, mode="check")
```

`grade` takes the exercise folder and reads its `check.py`. The same call runs
from a shell as `python -m qgcheck FOLDER CODE_FILE [--timeout S]`, which prints
the result below as one JSON object. That command is the check contract:
`rising test` runs it in the course's environment, and a remote runner would run
the same command.

[`qgcheck/runner.py`](../qgcheck/runner.py) writes the code to a temporary
directory and runs it with [`qgcheck/job.py`](../qgcheck/job.py) in a separate
process. `mode="run"` only runs the learner's code; `mode="check"` also runs the
cases. It returns:

```json
{
  "passed": false,
  "stdout": "listo\n",
  "error": null,
  "ms": 1180,
  "killed": null,
  "tests": [
    {
      "name": "n = 2, 3 y 4",
      "visible": true,
      "passed": false,
      "message": "Con n = 3 salen ['000', '011'], y deberían salir solo 000 y 111.",
      "hint": 1
    },
    {
      "name": "caso oculto 1",
      "visible": false,
      "passed": false,
      "message": "Con n = 5 salen ['00000', '00011'].",
      "hint": null
    }
  ]
}
```

`hint` is the number of the hint that the case names with `@hint`, or `null`.
`killed` is what stopped the job (`time`, `memory`, `disk`, `output` or `scan`)
or `null`.

- `error` carries the error of the learner's code, with its line when the error
  comes from a line, for example
  `NameError: name 'y' is not defined (línea 2: print(y))`. A timeout has no
  line. With an error, `tests` stays empty.
- The code may not weigh more than 20 000 bytes and stops at 10 s. Those 10 s
  count from when the process starts, with the libraries that the code and the
  cases import included. If it prints more than 64 KiB, it stops.
- The parameter `block=("qiskit_aer",)` makes those modules impossible to import
  in the learner's process.
- `grade` does not isolate the learner from the machine: it limits no memory,
  processes or network. The learner's code runs in a process distinct from the
  one that runs the cases, but with the same user. It is meant for the learner's
  own machine. Never expose it on a network.

## One result for every kind of exercise

`rising test` shows every exercise's check through one result
([`graders`](../cli/src/graders.ts)). It holds `passed`, `tests` (each with
`name`, `passed` and `message`), the `stdout` the work printed and the `error`
that stopped it. A Python exercise gets it from `qgcheck` as above, with its
extra keys. A shell exercise gets it from its `check.sh`: each `  ok    NAME`
line that `pass` in `exercises/lib.sh` prints becomes a passed test, each
`  todo  NAME` line from `fail` a failed one, other lines become `stdout`, and
the exit code gives `passed`. The verdict line `verdict` prints is for whoever
runs `check.sh` by hand; `rising` prints its own in the course's language.

A grader for a new language, such as Julia or JavaScript, is platform code that
gives this same result. A course chooses one by the files of its exercises and
its `runtime/`, never by a command written in `course.toml`. A grader written in
the course's language travels in the course's archive, as `qgcheck` does in
`graders/qgcheck/` ([`bundle`](../packages/course/src/bundle.ts)).

## Check the exercises

```sh
mise run test:exercises
bash courses/qiskit/test.sh
```

[`tests/exercises_test.py`](../tests/exercises_test.py) runs one test per
exercise. It checks that:

1. `solution.py` passes every case.
2. `starter.py` runs without error and fails some case.
3. A wrong solution fails with a useful message, and so do the wrong programs of
   `tests/mutants/<exercise>/` (the ones that make each hidden case fail; they
   are complete programs).
4. Every hidden case that fails names its input.
5. The grader limits hold: the timeout, the code size and blocked modules.

`mise run test:exercises` runs them once per course with a `runtime/`, with
`pytest -n auto` (one worker per physical core), in the environment the course's
lock builds for learners plus the root dev group's tools. `RISING_COURSE` names
the course a run grades, so a package the lock lacks fails here before a learner
meets it. The grader's own tests grade Qiskit exercises and run with the Qiskit
course.

Each `courses/*/test.sh` installs `rising` into a fresh environment, then pulls
every exercise of the course, checks that the starter fails and the solution
passes, and reads the lessons. `mise run test:courses` runs all three.
