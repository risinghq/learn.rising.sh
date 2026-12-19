# Monitor, tag and save jobs

A job on the service has a life of its own. It goes through states, it occupies
the QPU for a different time than it takes to finish, and it keeps results that
you can retrieve days later. You will follow it, tag it and save it to disk.

You need to know `Sampler` and `Estimator` and that `run` returns a `job`, from
the earlier lessons.

## The state of a job

A job goes through several states: pending, running, completed, failed or
cancelled. From the `job` object you control it like this:

| Method                       | What for               |
| ---------------------------- | ---------------------- |
| `job.status()`               | current state          |
| `job.job_id()`               | identifier             |
| `job.result()`               | results (waits)        |
| `job.wait_for_final_state()` | wait until it finishes |
| `job.cancel()`               | cancel (no way back)   |

With `service.job(id)` and the identifier you retrieve it at any time, even days
later.

## Why is it still "running"?

Sometimes a job that should take seconds stays running for a long time. This is
normal. A job becomes running as soon as its classical preprocessing starts, not
when it enters the QPU. That preprocessing runs in parallel for several jobs,
but the QPU runs only one at a time, so the others wait their turn. This is QPU
contention. It also happens during a calibration.

So running time is not your usage. Usage and the maximum time count only the
time the QPU is blocked for you. In a session it is different. During its active
window you have the machine to yourself.

## Usage and metrics

`service.usage()` tells you how much you have left on the active instance.
`service.jobs()` lists your jobs, with filters such as `created_after` or
`session_id`. You can add up their usage, for example over the last seven days.
And `job.properties()` returns the backend properties at the moment your job
ran: T1, T2, readout errors. They also appear in Workloads, in the calibration
history.

```python no-run
from datetime import datetime, timedelta

print(service.usage())
jobs = service.jobs(limit=None, created_after=datetime.now() - timedelta(days=7))
print(sum(job.usage() for job in jobs), "s in 7 days")
properties = job.properties()  # properties at run time
print(properties.t1(0), properties.readout_error(0))
```

## Tags

To organize experiments, tag your jobs, for example with the mitigation setting
or the parameters you used. You assign them before running, in
`options.environment.job_tags`. `update_tags` changes them afterwards, but it
overwrites. To add one, include the earlier ones again. And
`service.jobs(job_tags=...)` filters by them.

```python no-run
sampler.options.environment.job_tags = ["experiment-2025", "sampler-example"]
job = sampler.run([isa_circuit])
job.update_tags(["experiment-2025", "sampler-example", "127-qubit"])  # overwrites
service.jobs(job_tags=["experiment-2025", "sampler-example"])
```

**Think.** A job has the tags `["a", "b"]` and you call
`job.update_tags(["c"])`. Which tags does it end up with?

<details data-kind="written" data-id="update-tags">
<summary>Answer</summary>

Only `["c"]`. `update_tags` replaces the whole list. To add one, pass the
current tags followed by the new one.

- Gives `["c"]` as the result.
- Says `update_tags` replaces the whole list.
- Says how to add a tag: pass the current tags plus the new one.

</details>

## Save and retrieve results

IBM stores the results of all your jobs, so you can retrieve them after
restarting Python. `service.jobs()` filters by date, backend, state or session,
and `service.job(id)` retrieves one by its identifier.

To save them to disk, use Python's `json` module with the `RuntimeEncoder`
encoder. You read them back with `RuntimeDecoder`.

### Before you save, bet

We save a local result to disk and read it back. What object do you think we get
at the end, and what happens to the counts?

<details>
<summary>Result</summary>

It is a `PrimitiveResult` again, with the same counts. The encoder serializes
the whole object, and you do not need the service to read it.

</details>

```python
import json
import os
import tempfile
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorSampler
from qiskit_ibm_runtime import RuntimeDecoder, RuntimeEncoder

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
result = StatevectorSampler(seed=3).run([qc]).result()  # or retrieved_job.result()

with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as file:
    json.dump(result, file, cls=RuntimeEncoder)
    name = file.name
with open(name) as file:
    loaded = json.load(file, cls=RuntimeDecoder)
os.unlink(name)
print(type(loaded).__name__, loaded[0].data.meas.get_counts())
```

```text
PrimitiveResult {'00': 515, '11': 509}
```

## What a saved result weighs

It looks wasteful to save the whole result when you only plot the counts.
Compare both files for 16 qubits: a GHZ state, which gives two outcomes, and a
uniform superposition, which gives up to 65 536.

```python
def sizes(entangled, shots):
    qc = QuantumCircuit(16)
    qc.h(0)
    for q in range(1, 16):
        if entangled:
            qc.cx(0, q)
        else:
            qc.h(q)
    qc.measure_all()
    result = StatevectorSampler(seed=3).run([qc], shots=shots).result()
    counts = result[0].data.meas.get_counts()
    whole = len(json.dumps(result, cls=RuntimeEncoder))
    return len(counts), len(json.dumps(counts)), whole


for name, entangled in (("GHZ", True), ("uniform", False)):
    for shots in (1000, 100_000):
        print(name, shots, *sizes(entangled, shots))
```

```text
GHZ 1000 2 50 867
GHZ 100000 2 54 26693
uniform 1000 995 22885 3247
uniform 100000 51255 1178865 267313
```

The columns are the distinct outcomes, the bytes of the counts and the bytes of
the whole result. The encoder packs each shot into bits and compresses them, so
the whole result costs at most about 3 bytes per shot here. Counts cost one line
of text per distinct outcome. They win when there are few outcomes, and take
four to seven times more space when there are many.

Counts also lose the order of the shots. Without it you cannot split the run in
two halves to see whether the device drifted. Save the whole result, and compute
the counts when you need them.

## What goes wrong

**The list stops at ten.** `service.jobs()` returns the 10 most recent jobs. A
sum of usage over that list is too low and gives no warning. Pass `limit=None`,
with a filter such as `created_after` so the request stays small.

**The file does not say what ran.** A result holds the data and a little
metadata. It does not hold the circuit:

```python
print(result.metadata, result[0].metadata)
try:
    json.dumps(result)
except TypeError as error:
    print(error)

record = {"circuit": qc, "result": result, "note": "Bell, no mitigation"}
loaded = json.loads(json.dumps(record, cls=RuntimeEncoder), cls=RuntimeDecoder)
print(loaded["circuit"] == qc, loaded["note"])
```

```text
{'version': 2} {'shots': 1024, 'circuit_metadata': {}}
Object of type PrimitiveResult is not JSON serializable
True Bell, no mitigation
```

The encoder also accepts a dictionary that contains circuits and results. Save
them together, with the settings you will want to compare.

**The decoder is missing.** `json.dumps` without `RuntimeEncoder` fails at once,
as above. `json.load` without `RuntimeDecoder` does not fail: it returns a plain
dictionary with the keys `__type__` and `__value__`, and the error appears
later, when you ask it for `.data`.

**One failed job stops the loop.** `job.result()` raises an error when the job
failed or was cancelled. In a loop over many jobs, check that `job.status()` is
`"DONE"` first. If the job is still running, `result()` waits, and so does
everything behind it.

```exercise
save-and-load
add-tag
save-by-tag
archive-jobs
```

## To think about

- Your archive script runs every night. Which jobs must it visit again, and
  which can it skip without asking the service for their result?

- "Running" includes preprocessing and waiting for the QPU. How would you
  explain to someone why their job of seconds took twenty minutes?
- Tags are the memory of your experiments. What information would you put in the
  tags of your project?

## Summary

- `job.status()`, `job_id()`, `result()`, `wait_for_final_state()` and
  `cancel()` control a job.
- "Running" includes classical preprocessing and waiting for the QPU. It is not
  usage.
- Tags: `options.environment.job_tags`, `update_tags` (overwrites) and
  `service.jobs(job_tags=…)`.
- Retrieve: `service.job(id)` and `service.jobs(...)`, which stops at 10 jobs
  unless you pass `limit`. Save: `RuntimeEncoder` and `RuntimeDecoder`.
- Save the whole result with its circuit and settings. Counts lose the order of
  the shots and can take more space.

To go further on your own:

- Tag three jobs with different mitigation settings and retrieve them by
  filtering on the tag.
- Original guides:
  [monitor-job](https://quantum.cloud.ibm.com/docs/en/guides/monitor-job),
  [add-job-tags](https://quantum.cloud.ibm.com/docs/en/guides/add-job-tags) and
  [save-jobs](https://quantum.cloud.ibm.com/docs/en/guides/save-jobs).
