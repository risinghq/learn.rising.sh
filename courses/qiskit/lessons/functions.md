# Qiskit Functions

Qiskit Functions package part of the quantum workflow and run it in the IBM
cloud. IBM and partner companies offer them. You will tell their two kinds
apart, load a function from the catalog, run it and follow its job.

You need to know what a PUB is and how to follow a `job`, from the earlier
lessons.

## Two kinds of functions

They are experimental and only available on the Premium, Flex and On-Prem plans.

- **Circuit functions**: take abstract PUBs and return mitigated expectation
  values. They transpile, suppress and mitigate errors for you. They are for
  researchers who want to focus on the algorithm.
- **Application functions**: take domain data, such as molecules or graphs, and
  return domain answers, such as energies or optima. They are for experts in
  other fields who bring in quantum computing without translating their data
  into circuits.

## Access the catalog

You can use IBM's functions directly. Third-party functions ask for a license or
a free trial, which you request from the catalog with the identifier of your IBM
Cloud access group.

The client is the `qiskit-ibm-catalog` package. As with the Runtime service, you
save your account once with `save_account`, in a trusted environment, and after
that `QiskitFunctionsCatalog` is enough. The instance must have Functions access
enabled. And as always: never put your API key in the code.

```sh
pip install qiskit-ibm-catalog
```

```python no-run
from qiskit_ibm_catalog import QiskitFunctionsCatalog

QiskitFunctionsCatalog.save_account(
    channel="ibm_quantum_platform", token="<your-key>", instance="<crn>"
)  # once
catalog = QiskitFunctionsCatalog(channel="ibm_quantum_platform")
catalog.list()
```

```text
[QiskitFunction(qunova/hivqe-chemistry),
 QiskitFunction(algorithmiq/tem),
 QiskitFunction(qedma/qesem),
 QiskitFunction(ibm/circuit-function),
 QiskitFunction(q-ctrl/optimization-solver), ...]
```

## Run a function

You load a function with `catalog.load` and its name, `provider/name`. Each
function has its own inputs and options: this one, Qedma's QESEM, takes PUBs and
the backend name.

```python no-run
qesem = catalog.load("qedma/qesem")
job = qesem.run(
    pubs=[(circuit, [avg_magnetization, observable])],
    backend_name="ibm_fez",
)
print(job.job_id)
```

By default you can only have one function job running at a time.

### Before you run, bet

You run the function naming a backend your instance has no access to:

```python no-run
job = qesem.run(
    pubs=[(circuit, [avg_magnetization])],
    backend_name="ibm_nonexistent",  # your instance cannot see it
)
```

What does `run` do?

<details>
<summary>Result</summary>

It fails right away, with an error. Before sending anything, `run` checks your
remaining capacity and your access to the backend, instead of letting the job
fail later in the queue.

</details>

The same check, locally: the function knows its backends and rejects the job
before launching it.

```python
class Function:
    backends = frozenset(("fake_fez", "fake_brisbane"))

    def run(self, pubs, backend_name):
        if backend_name not in self.backends:
            raise ValueError(f"no access to {backend_name}")
        return "job"


try:
    Function().run(pubs=[], backend_name="ibm_nonexistent")
except ValueError as e:
    print("ValueError:", e)
```

```text
ValueError: no access to ibm_nonexistent
```

## Job states

The states are the same as in Serverless:

- `QUEUED`: in the queue, with a priority based on how much Functions you have
  used.
- `INITIALIZING`: the environment is prepared.
- `RUNNING`: with the substates `MAPPING`, `OPTIMIZING_FOR_HARDWARE`,
  `WAITING_FOR_QPU`, `EXECUTING_QPU` and `POST_PROCESSING`.
- `DONE`: finished.
- `ERROR`: something failed; `job.error_message()` says why.
- `CANCELED`: canceled.

## Follow and debug

`status`, `result` and `cancel`, as always. A function launches its own Runtime
jobs: `runtime_jobs()` returns their identifiers and `runtime_sessions()` the
sessions or batches it grouped. `logs()` fetches the logs, and
`filtered_logs(include=...)` only the lines that match a regular expression.
`catalog.jobs` lists your jobs with filters by function, status or date, and
`catalog.job` retrieves one by its identifier.

```python no-run
job.status()
job.result()
job.cancel()
job.runtime_jobs()  # IDs of the Runtime jobs
job.runtime_sessions()
print(job.filtered_logs(include="iteration"))
catalog.jobs(function=qesem, status="ERROR", created_after="2024-01-01T00:00:00Z", limit=5)
catalog.job(job_id)
job.error_message()
```

**Think.** A chemist wants the ground-state energy of a molecule and knows
nothing about circuits. Which kind of function suits her?

<details>
<summary>Answer</summary>

An application function, for example Qunova's HI-VQE: it takes the geometry of
the molecule and returns energies. A circuit function would need her to already
have circuits and observables.

</details>

## Your turn

Three exercises on the catalog interface, run locally: load and run a function
and follow its states, fix the name of a reachable backend, and gather the
states, Runtime jobs, logs and error of a job into one summary.

```exercise
run-function
reachable-backend
job-summary
```

## To think about

- Why is it good for `run` to validate backend access before sending the job,
  instead of letting it fail in the queue?
- Your job has been `RUNNING` for hours and you want to know what is going on.
  Which job methods would you use, in what order, and what do you expect to find
  in each?

## Summary

- Circuit functions (PUBs → mitigated values) and application functions (domain
  data → solution).
- `QiskitFunctionsCatalog` · `catalog.list()` · `catalog.load("provider/name")`.
- `function.run(...)` · one job at a time · `status`, `result`, `logs`,
  `cancel`.
- `runtime_jobs()`, `runtime_sessions()`, `catalog.jobs(...)`,
  `error_message()`.

To go further on your own:

- Open the [function catalog](https://quantum.cloud.ibm.com/functions) and read
  the page of one circuit function and one application function.
- If you have a Premium plan, run `ibm/circuit-function` with a small circuit
  and look at its `runtime_jobs()`.
- Original guides:
  [functions](https://quantum.cloud.ibm.com/docs/en/guides/functions) and
  [functions-get-started](https://quantum.cloud.ibm.com/docs/en/guides/functions-get-started).
