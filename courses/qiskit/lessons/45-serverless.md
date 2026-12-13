# Qiskit Serverless

Qiskit Serverless runs the full Qiskit pattern in the IBM cloud, not just the
quantum part. You will write a program, upload it, run it and parallelize its
classical work.

You need to know how to transpile a circuit and that `run` returns a `job`, from
the earlier lessons.

## What it is for

It serves three purposes:

- Parallelize classical tasks, such as preprocessing and postprocessing.
- Keep long jobs alive even if you turn off your computer.
- Deploy reusable programs.

It is experimental and only available on the Premium, Flex and On-Prem plans.
The resources per node:

| Node     | Resources                   | Active jobs |
| -------- | --------------------------- | ----------- |
| standard | 24 vCPU · 120 GB            | 2           |
| with GPU | 24 vCPU · 120 GB · 1 × L40S | 4           |

You install two packages, which require Python 3.11 or later:
`qiskit-ibm-catalog`, the client that uploads and runs programs, and
`qiskit_serverless`, the server-side tools.

```sh
pip install qiskit-ibm-catalog qiskit_serverless
```

## Write the program

A Serverless program is a Python file inside its own folder, for example
`source_files/`, which is uploaded whole. The program reads its inputs with
`get_arguments()`, which only accepts serializable values. That is why you pass
the backend name as text, not the object. Inside the program, you create the
service with `get_runtime_service()`, not with `QiskitRuntimeService`. That way
the jobs it launches are tied to the Serverless job, for their status, logs and
usage. At the end, `save_result` returns the results.

```python no-run
# source_files/transpile_remote.py
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_serverless import get_arguments, save_result, get_runtime_service

arguments = get_arguments()
circuits = arguments.get("circuits")
backend_name = arguments.get("backend_name")
optimization_level = arguments.get("optimization_level")

service = get_runtime_service()
backend = service.backend(backend_name)
pm = generate_preset_pass_manager(optimization_level=optimization_level, backend=backend)

save_result({"transpiled_circuits": [pm.run(c) for c in circuits]})
```

**Think.** What is wrong with the call
`program.run(circuits=circuits, backend=backend)`?

<details>
<summary>Answer</summary>

The `backend` object cannot be serialized. The inputs and outputs of a program
must be plain data. You pass `backend_name="ibm_fez"` and the backend is created
inside the program.

</details>

## Upload it

You authenticate with `QiskitServerless`, which uses your saved API key, as in
the account lesson. Then you describe the program with `QiskitFunction`: a
title, the entry file (`entrypoint`) and the working folder (`working_dir`).
`upload` compresses the folder and uploads it, and `serverless.list()` shows
your programs. You can also declare pip dependencies.

```python no-run
from qiskit_ibm_catalog import QiskitServerless, QiskitFunction

serverless = QiskitServerless()
transpile_remote = QiskitFunction(
    title="transpile_remote_serverless",
    entrypoint="transpile_remote.py",
    working_dir="./source_files/",
)
serverless.upload(transpile_remote)
serverless.list()
```

```text
[QiskitFunction(transpile_remote_serverless)]
```

## Run it

You load the program with `load` and call it with `run`, passing the inputs as
named arguments, like a Python function.

```python no-run
program = serverless.load("transpile_remote_serverless")
job = program.run(circuits=circuits, backend_name="ibm_fez", optimization_level=3)
job.status()  # QUEUED → INITIALIZING → RUNNING → DONE
job.logs()  # print() output
job.result()  # {"transpiled_circuits": [...]}
job.stop()
serverless.jobs()  # earlier jobs
```

The job goes through these states:

- `QUEUED`: waiting in the queue.
- `INITIALIZING`: the environment is prepared and the dependencies are
  installed.
- `RUNNING`: the program runs. `job.logs()` shows what it prints.
- `DONE`: finished. `job.result()` returns what you saved with `save_result`.

`job.stop()` stops it, and `serverless.jobs()` lists earlier jobs.

## Announce the stage

Inside the program you can say which stage you are in with `update_status`. The
detailed states follow the pattern: map the problem, optimize for the hardware,
wait for the QPU, run on the QPU and postprocess. When you finish with
`save_result`, the status changes to `DONE` automatically.

```python no-run
from qiskit_serverless import update_status, Job

update_status(Job.MAPPING)  # RUNNING: MAPPING
update_status(Job.OPTIMIZING_HARDWARE)  # RUNNING: OPTIMIZING_FOR_HARDWARE
update_status(Job.WAITING_QPU)  # RUNNING: WAITING_FOR_QPU
update_status(Job.EXECUTING_QPU)  # RUNNING: EXECUTING_QPU
update_status(Job.POST_PROCESSING)  # RUNNING: POST_PROCESSING
```

## Parallelize

The main advantage is parallelizing classical work. You decorate a function with
`distribute_task`, stating the resources each task needs, and each call runs on
its own worker. `get` waits and gathers the results. You can ask for whole cores
or fractions, and memory in bytes.

### Before you parallelize, bet

This function carries the `distribute_task` decorator, and we call it once with
a circuit. What is `x` right after the call?

```python no-run
@distribute_task(target={"cpu": 1})
def transpile_remote(circuit, optimization_level, backend):
    pm = generate_preset_pass_manager(
        optimization_level=optimization_level, backend=service.backend(backend)
    )
    return pm.run(circuit)


x = transpile_remote(circuit, 3, backend)
```

<details>
<summary>Result</summary>

`x` is not the transpiled circuit. It is a reference to an asynchronous task
that runs on another worker. You collect the result with `get`.

</details>

The full pattern creates one reference per circuit and gathers the results:

```python no-run
from qiskit_serverless import distribute_task, get


@distribute_task(target={"cpu": 1})
def transpile_remote(circuit, optimization_level, backend):
    pm = generate_preset_pass_manager(
        optimization_level=optimization_level, backend=service.backend(backend)
    )
    return pm.run(circuit)


refs = [transpile_remote(c, 3, backend) for c in circuit_list]  # in parallel
transpiled = get(refs)

# @distribute_task(target={"cpu": 16, "mem": 2 * 1024**3})
```

The same idea works locally with a `ThreadPoolExecutor`: each call returns a
`Future` right away, and `get` waits for each reference. This is how the
decorator behaves, simulated with a transpile for `FakeFez`:

```python
from concurrent.futures import ThreadPoolExecutor

from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez

pool = ThreadPoolExecutor(max_workers=4)


def distribute_task(target):
    def decorator(function):
        return lambda *args: pool.submit(function, *args)

    return decorator


def get(refs):
    return [ref.result() for ref in refs]


backend = FakeFez()
pm = generate_preset_pass_manager(optimization_level=1, backend=backend, seed_transpiler=1)


@distribute_task(target={"cpu": 1})
def transpile_one(circuit):
    return pm.run(circuit).depth()


qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
x = transpile_one(qc)
print(type(x).__name__)
refs = [transpile_one(qc) for _ in range(3)]
print(get(refs))
```

```text
Future
[7, 7, 7]
```

## Manage data

Serverless has a data directory, `/data`, shared between your programs, with two
limits: only `tar` and `h5` files, and no subfolders. `file_upload` uploads a
file tied to a function, `files` lists them, and from the program
`file_download` downloads it so you can unpack it and use it as you would
locally. `file_delete` deletes it.

```python no-run
serverless.file_upload(file="transpile_demo.tar", function=transpile_remote)
serverless.files(function=transpile_remote)
# inside the program:
path = serverless.file_download(serverless.files()[0])
serverless.file_delete(...)
```

## Port your code

To take an experiment you already have locally to Serverless:

| Locally                   | In Serverless                      |
| ------------------------- | ---------------------------------- |
| variables in the notebook | `get_arguments()`                  |
| `QiskitRuntimeService()`  | `get_runtime_service()`            |
| sequential loop           | `@distribute_task` + `get(refs)`   |
| `print(result)`           | `save_result({...})`               |
| exception on screen       | `try` + `traceback` → `job.logs()` |

The guide also recommends wrapping the work in a `try` and printing the
traceback of any exception, so you can see it later in the logs.

## Your turn

Three exercises on the Serverless contract, run locally: transpile a list of
circuits for `FakeFez`, fix the input so it is serializable, and split the work
with `distribute_task` and `get`.

```exercise
run-program
serializable-input
parallel-tasks
```

## To think about

- Why does Serverless require the inputs to be serializable? Think about where
  your program runs and where your notebook runs.
- You have a notebook that transpiles 500 circuits one after another. What would
  you change to take it to Serverless, and which parts would you leave
  sequential?

## Summary

- A remote program reads with `get_arguments()` and returns with
  `save_result()`.
- You describe it with `QiskitFunction(title, entrypoint, working_dir)` and
  upload it with `serverless.upload`. You run it with `load(...).run(...)`.
- `@distribute_task(target={"cpu": 1})` returns references. `get(refs)` gathers
  the results.
- Inside the program: `get_runtime_service()`. Data lives in `/data` (only `tar`
  and `h5`).

To go further on your own:

- Turn one of your notebooks that transpiles 30 random circuits into a
  Serverless program and compare the time with the local version.
- Check the current documentation at
  [Qiskit Serverless on GitHub](https://qiskit.github.io/qiskit-serverless/).
  The tool changes fast.
- Original guides:
  [serverless](https://quantum.cloud.ibm.com/docs/en/guides/serverless),
  [serverless-first-program](https://quantum.cloud.ibm.com/docs/en/guides/serverless-first-program),
  [serverless-run-first-workload](https://quantum.cloud.ibm.com/docs/en/guides/serverless-run-first-workload),
  [serverless-manage-resources](https://quantum.cloud.ibm.com/docs/en/guides/serverless-manage-resources)
  and
  [serverless-port-code](https://quantum.cloud.ibm.com/docs/en/guides/serverless-port-code).
