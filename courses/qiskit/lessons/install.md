# Install and configure Qiskit

You will create a virtual environment, install the SDK and the IBM client, and
adjust Qiskit's local configuration.

You need 64-bit Python and a terminal. No section asks for an IBM account.

## The virtual environment

A virtual environment is an isolated Python for each project: you install what
you want without touching your machine's base Python. If something breaks, you
delete the environment and start again. The usual place is a `.venv` folder
inside the project:

```text
my-project/
├── .venv/        ← the virtual environment
└── program.py
```

The Qiskit page on PyPI says which Python versions each Qiskit version supports.

## Create and activate the environment

Go into the project folder, create the environment and activate it:

```sh
$ python -m venv .venv
```

```sh
$ source .venv/bin/activate           # macOS and Linux
```

```sh
PS> .venv\Scripts\Activate.ps1        # Windows: PowerShell
$ source .venv/scripts/activate       # Windows: Git Bash
> .venv\Scripts\activate              # Windows: cmd
```

## Install with pip

With the environment active, `pip` installs packages and `pip list` shows what
you have:

```sh
$ pip install qiskit
$ pip install "qiskit[visualization]"
$ pip install jupyter && jupyter notebook
$ pip install qiskit-ibm-runtime
$ pip install -U qiskit qiskit-ibm-runtime
```

- `qiskit` is the SDK.
- The `visualization` extra adds what you need to draw circuits and use
  notebooks.
- `jupyter` opens notebooks with `jupyter notebook`.
- `qiskit-ibm-runtime` is the client for IBM's processors.
- `pip install -U` upgrades. Check the release notes often.

## Check the installation

Import `qiskit` and print its version. This course uses Qiskit 2.6:

```python
import qiskit

print(".".join(qiskit.__version__.split(".")[:2]))
```

```text
2.6
```

Check the interpreter too: it must be 64-bit CPython:

```python
import platform
import struct

print(platform.python_implementation(), struct.calcsize("P") * 8)
```

```text
CPython 64
```

If you only plan to work locally with the simulators that come with Qiskit, you
are done. For IBM hardware you also need an account; the account guide covers
it.

## Operating systems

Qiskit sorts systems into three tiers:

| Tier | What it means                         | Systems                                              |
| ---- | ------------------------------------- | ---------------------------------------------------- |
| 1    | tested on every change, with binaries | Linux x86_64, macOS ARM64, Windows 64, Linux AArch64 |
| 2    | binaries, not tested in development   | macOS x86_64                                         |
| 3    | untested binaries, may need compiling | Linux ppc64le, Linux s390x                           |

Since Qiskit 2.0 only 64-bit platforms and only the CPython interpreter are
supported. PyPy, for example, is not supported.

## An environment you can rebuild

`pip install qiskit` installs the newest version on the day you run it. Run it
again in six months and you get another one, with another transpiler. Does it
matter? We transpiled the same 8-qubit circuit for the same line of qubits, at
level 2 and with seed 0, in four versions:

| Qiskit | `cz` gates | Depth |
| ------ | ---------- | ----- |
| 1.4.2  | 110        | 204   |
| 2.0.3  | 105        | 177   |
| 2.2.3  | 105        | 184   |
| 2.6.3  | 95         | 173   |

A fixed seed repeats a result inside one version, not across versions. Between
the first row and the last there are 15 gates that you did not remove. If you
compare this month's run with last year's, you are also comparing transpilers.

Write the exact versions next to the project while it works:

```sh
$ python -m pip freeze > requirements.txt
$ python -m pip install -r requirements.txt   # later, in a new environment
```

The file has one `name==version` per line, for what you installed and for what
came with it. Print the version next to your results as well, as you do with the
seed:

```python
from importlib.metadata import version

pins = "qiskit==1.4.2"
name, wanted = pins.split("==")
print(name, version(name) == wanted)
```

```text
qiskit False
```

## Install from source

For the development version, or to contribute, install from source. Part of the
SDK is written in Rust, so you need a Rust compiler; the easiest way is
`rustup`:

```sh
$ git clone https://github.com/Qiskit/qiskit.git
$ cd qiskit
$ pip install -r requirements-dev.txt     # optional: tests
$ pip install -e .                        # editable mode
$ python setup.py build_rust --release --inplace
```

In editable mode the extensions are compiled without optimization;
`build_rust --release` compiles them in release mode. If you change Rust code,
compile again. The IBM client installs the same way from its own repository,
without Rust: `git clone …/qiskit-ibm-runtime.git` and
`pip install -e ".[dev]"`.

### Before you configure, bet

Your `settings.conf` sets the default optimization level to 0. You transpile,
without naming a level, a circuit with two Hadamards in a row. Two Hadamards in
a row cancel each other. How many are left in the transpiled circuit?

<details>
<summary>Result</summary>

Both. At level 0 the transpiler optimizes nothing.

</details>

## Local configuration

Qiskit reads an optional configuration file, `settings.conf`, in the `.qiskit`
folder of your user. Another path is set with the `QISKIT_SETTINGS` variable:

```text
[default]
circuit_drawer = mpl
circuit_mpl_style = default
state_drawer = hinton
transpile_optimization_level = 3
parallel = False
num_processes = 15
min_qpy_version = 14
```

- `circuit_drawer`: the default drawer, `text`, `mpl` or `latex`.
- `circuit_mpl_style`: the matplotlib style.
- `state_drawer`: how states are drawn.
- `transpile_optimization_level`: the level of `transpile` when the call does
  not name one, from 0 to 3. `generate_preset_pass_manager` has its own default
  level.
- `parallel` and `num_processes`: parallelism with several processes.
- `min_qpy_version`: rejects old QPY files, for security.

At level 0 nothing is optimized, as in the bet: the two Hadamards stay even
though they cancel. Checked directly:

```python
from qiskit import QuantumCircuit, transpile

qc = QuantumCircuit(1)
qc.h(0)
qc.h(0)
print(dict(transpile(qc, optimization_level=0).count_ops()))
print(dict(transpile(qc, optimization_level=1).count_ops()))
```

```text
{'h': 2}
{}
```

## Environment variables

Some variables change how Qiskit behaves:

| Variable                               | Effect                                                          |
| -------------------------------------- | --------------------------------------------------------------- |
| `QISKIT_PARALLEL` · `QISKIT_NUM_PROCS` | multiprocessing and the maximum number of processes             |
| `RAYON_NUM_THREADS`                    | threads of multithreaded code (by default, one per logical CPU) |
| `QISKIT_FORCE_THREADS`                 | use threads even inside parallel processes                      |
| `QISKIT_SABRE_ALL_THREADS`             | SABRE uses all CPUs: better quality, less reproducible          |

If Qiskit is already running in parallel with processes, it does not also launch
threads, so it does not saturate the CPU; `QISKIT_FORCE_THREADS` forces it.

**Think.** You want Qiskit to use at most 4 threads in its multithreaded
functions. Which variable do you set?

<details data-kind="written" data-id="thread-limit">
<summary>Answer</summary>

`RAYON_NUM_THREADS=4`. `QISKIT_NUM_PROCS` limits processes, which are something
else, and `QISKIT_PARALLEL` is only switched on or off.

- Names `RAYON_NUM_THREADS` set to 4.
- Says `QISKIT_NUM_PROCS` limits processes, not threads.
- Says `QISKIT_PARALLEL` only switches parallelism on or off.

</details>

## Notebooks

A Jupyter notebook is an `.ipynb` file, which inside is JSON: a dictionary with
`nbformat`, `nbformat_minor`, `metadata` and a list `cells`. Each cell states
its `cell_type` (`code`, `markdown` or `raw`) and its `source`, the text as a
list of lines or as a single string.

This example reads the code of a small notebook:

```python
import json

text = json.dumps(
    {
        "nbformat": 4,
        "nbformat_minor": 5,
        "metadata": {},
        "cells": [
            {"cell_type": "markdown", "source": "# Title\n"},
            {
                "cell_type": "code",
                "source": ["x = 1\n", "print(x)\n"],
                "execution_count": None,
                "outputs": [],
            },
        ],
    }
)
notebook = json.loads(text)
code = ["".join(c["source"]) for c in notebook["cells"] if c["cell_type"] == "code"]
print(code)
```

```text
['x = 1\nprint(x)\n']
```

You can also work online, with nothing to install. OVHcloud AI notebooks come
with Qiskit preinstalled, though not in every region, and qBraid Lab adds it
from its dashboard. In Google Colab, IBM Watson Studio or Azure Machine Learning
Studio it is enough to install it in a cell:

```python no-run
%pip install qiskit
```

## What goes wrong

**`No module named 'qiskit'` in a notebook.** Almost always Jupyter is running
in another environment, for example the base Anaconda environment. Open Jupyter
from the environment where you installed Qiskit.

**`pip` installs into another Python.** The install succeeds and the import
still fails. The `pip` your terminal finds may belong to another interpreter.
Write `python -m pip install qiskit`: the packages go to the same `python` that
will import them. `python -c "import sys; print(sys.prefix)"` prints the
environment in use.

**You upgrade an environment from before Qiskit 1.0.** The packaging changed in
that version, and the old and new packages cannot live together.
`pip install -U` leaves an environment that does not import. Make a new one.

**`Failed building wheel for ...`.** Some package has no binaries for your
platform and `pip` tries to compile it. Read that package's documentation to
install what it needs to compile. A Python released a few weeks ago often causes
this, because the binaries are not out yet.

**A setting you forgot.** `settings.conf` applies to every project of your user.
A `transpile_optimization_level` you wrote there last year changes today's gate
counts, and a colleague with the same code gets others. Name the level in the
call when the number matters.

**Think.** You installed Qiskit in your `.venv`, but you opened Jupyter from
Anaconda Navigator and `import qiskit` fails. What is the most likely cause?

<details data-kind="written" data-id="wrong-environment">
<summary>Answer</summary>

Jupyter is using another environment, one without Qiskit. Pick the right
environment or launch Jupyter from it. It is not a problem with the operating
system or with compiling.

- Says Jupyter runs in a different environment from `.venv`.
- Says that environment has no Qiskit.
- Gives the fix: pick the right environment or launch Jupyter from it.

</details>

```exercise
settings-conf
notebook-code
new-notebook
version-pins
```

## To think about

- What advantage does a virtual environment per project give you? Explain it
  with an example of something that could go wrong without it.
- A marimo notebook is a `.py` file; a Jupyter one is an `.ipynb`. What
  advantage do you see in the first, and when would you need to convert it to
  Jupyter?

## Summary

- One virtual environment per project, in `.venv`.
- `pip install qiskit` for the SDK and `pip install qiskit-ibm-runtime` for IBM
  hardware.
- `No module named 'qiskit'` in a notebook: Jupyter runs in another environment.
- `~/.qiskit/settings.conf` and a few variables (`RAYON_NUM_THREADS`,
  `QISKIT_PARALLEL`) adjust drawing, optimization and parallelism.

To go further on your own:

- Create a new project with its own `.venv`, install `qiskit[visualization]` and
  `qiskit-ibm-runtime`, and check the versions.
- Create `~/.qiskit/settings.conf` with `circuit_drawer = mpl` and check that
  `qc.draw()` now draws with matplotlib.
- Original guides:
  [install-qiskit](https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit)
  ·
  [install-qiskit-source](https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit-source)
  ·
  [configure-qiskit-local](https://quantum.cloud.ibm.com/docs/en/guides/configure-qiskit-local)
  ·
  [online-lab-environments](https://quantum.cloud.ibm.com/docs/en/guides/online-lab-environments)
  ·
  [install-qiskit-runtime](https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit-runtime)
  ·
  [install-qiskit-runtime-source](https://quantum.cloud.ibm.com/docs/en/guides/install-qiskit-runtime-source).
