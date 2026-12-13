# Execution modes: job, batch and session

One request, several jobs at once or a dedicated window: execution modes decide
how your jobs are scheduled on the processor. You will learn to choose between
them and to open and close batches and sessions.

You need to know `Sampler`, `Estimator` and the `mode` option, from the earlier
lessons.

## The three modes

| Mode    | What it is                    | Access                          |
| ------- | ----------------------------- | ------------------------------- |
| job     | one request · `mode=backend`  | shared                          |
| batch   | independent jobs, all at once | shared · parallel preprocessing |
| session | dedicated window · iterative  | **exclusive** · no calibrations |

- **Job**: a single request to a primitive, with no context manager.
- **Batch**: several independent jobs sent at once. The system parallelizes
  their classical preprocessing and runs the quantum parts back to back. It does
  not guarantee order or give exclusive access.
- **Session**: a dedicated window for workloads of several jobs. During it you
  have the machine to yourself. Not even calibrations run.

In batches and sessions, the first job waits in the normal queue. With a single
job you gain nothing. And the Open plan does not allow sessions.

## Lifetimes

Batches and sessions have two timers:

- The **maximum time to live** (TTL) starts when the first job starts and never
  stops. When it ends, the batch or session ends. What is running finishes and
  what is queued fails.
- The **interactive TTL** starts when each job ends. If no other job arrives in
  time, the workload is deactivated for now and the queue returns to normal. A
  new job can reactivate it, waiting in the queue, as long as the maximum has
  not been reached.

|                   | Max TTL | Interactive TTL |
| ----------------- | ------- | --------------- |
| batch (paid)      | 8 h     | 1 min           |
| batch (Open)      | 10 min  | 1 min           |
| session (Premium) | 8 h     | 60 s            |

You cannot change the interactive TTL. You can change the maximum, with
`max_time`.

## How to choose

The general advice: use `batch`, unless your workload does not have all its
inputs ready at the start.

| Situation                                | Mode                         |
| ---------------------------------------- | ---------------------------- |
| a single request                         | job                          |
| many independent jobs                    | **batch** (default)          |
| iterative: classical optimizer in a loop | session                      |
| jobs under 1 min of QPU                  | merge them into a larger one |

`Batch` skips the queue for every job after the first, compiles in parallel,
suffers little drift between jobs, gives partial results if something fails and
costs less than a session. `Session` gives all that plus exclusive access. It is
ideal for iterative workloads that postprocess before the next step, but it
costs more, because it charges for active time. And if each job uses less than a
minute of QPU, merge them into a bigger one. There is a fixed overhead per job,
and classical preprocessing accepts up to five jobs in parallel.

**Think.** You want to compare six mitigation settings on the same circuit, and
you have everything ready from the start. Which mode?

<details>
<summary>Answer</summary>

`batch`: several independent jobs with all inputs ready. A session only adds
exclusivity that this workload does not need, and it may be better to merge the
six short jobs.

</details>

## Use a batch

You open a batch with the context manager `with Batch`, passing the backend.
Inside it, primitives are created without a mode and inherit it. Or you create a
`Batch` object and pass it as `mode`. Then you must close it by hand with
`close()`. When it closes, the batch stops accepting jobs, but the jobs already
sent finish.

### Before you run, bet

We will open a batch and ask for its details. But with a simulated backend there
is no service behind it. What do you think `batch.details()` prints?

<details>
<summary>Result</summary>

`None`. In local test mode the syntax works, but modes are ignored. There is no
real batch to give details about.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import Batch
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

backend = FakeBelemV2()
bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
bell.measure_all()
isa = generate_preset_pass_manager(backend=backend, optimization_level=1).run(bell)

with Batch(backend=backend, max_time="25m"):
    sampler = Sampler()
    jobs = [sampler.run([isa]) for _ in range(3)]
print([job.result()[0].data.meas.num_shots for job in jobs])

batch = Batch(backend=backend)
batch.close()
print(batch.details())
```

```text
[4096, 4096, 4096]
None
```

A useful pattern: split a long list of circuits into several jobs inside a
batch, to take advantage of parallel preprocessing. And be careful about leaving
the batch open. If you send jobs later, the TTL may run out before they run.

## Use a session

Sessions work the same way: `with Session`, or a `Session` object that you close
by hand. If you open one and send no jobs for thirty minutes, it closes by
itself. `session.status()` tells you whether it is pending, accepting jobs, not
accepting jobs or closed. The typical use is a classical optimizer that calls
`Estimator` at each iteration.

```python no-run
from scipy.optimize import minimize
from qiskit_ibm_runtime import Session
from qiskit_ibm_runtime.executor_estimator import Estimator

with Session(backend=backend) as session:
    estimator = Estimator(options={"default_shots": int(1e4)})
    res = minimize(
        cost_func,
        x0,
        args=(ansatz, hamiltonian, estimator),
        method="cobyla",
        options={"maxiter": 25},
    )
    print(session.status())
```

| How the session ends | Queued jobs       |
| -------------------- | ----------------- |
| max TTL              | are cancelled     |
| `session.cancel()`   | are cancelled     |
| `session.close()`    | run with priority |

Inside one session you can run two optimizations at once, with different threads
and tags.

## Frequently asked questions

| Question                               | Answer                                      |
| -------------------------------------- | ------------------------------------------- |
| Parallel jobs in a batch?              | up to the free lanes (usually 5)            |
| Does each batch job wait in the queue? | no: after the first, the rest have priority |
| Calibrations during the workload?      | batch: yes · session: no                    |
| Does a session charge while idle?      | yes: always close your sessions             |

**Think.** You finish sending jobs to a session and call `session.close()`. What
happens to the ones still in the queue?

<details>
<summary>Answer</summary>

They run with priority. Closing stops new jobs from entering, but the jobs
already sent finish. `cancel()`, in contrast, cancels them.

</details>

## Your turn

Three exercises. Open a local batch and collect three results. Split twenty
circuits into five jobs without losing or repeating any. Write the function that
chooses `job`, `batch` or `session` from the workload and the plan.

```exercise
three-jobs
split-circuits
choose-mode
```

## Your project: milestone VII

Milestone seven of the spin project brings together what this unit covers. First
you compare the Ising chain with and without fractional gates. Your Trotter
steps are exactly `rx` and `rzz`. Then you measure several time steps in a
batch, each in its own job. And you prepare the second real run. A guard
estimates the usage with the formula from the milestone V lesson. It lets you
send only if the switch is on and the usage fits in what is left of your Open
plan. These three exercises build the chain, the batch and the guard. The
practice recomputes the results of the earlier milestones, so it does not depend
on them.

```exercise
milestone7-chain
milestone7-batch
milestone7-guard
```

## To think about

- The right mode depends on the shape of the workload, not on the experiment.
  What three questions would you ask before choosing?
- A session charges its active time even if it runs nothing. What habit would
  avoid paying for an empty window?

## Summary

- `job`: one request · `batch`: independent jobs, all at once · `session`:
  exclusive window.
- Advice: `batch` by default, `session` only for iterative workloads, `job` for
  a single request.
- Max TTL (8 h on paid plans, 10 min for an Open batch) and interactive TTL (1
  min for a batch, 60 s for a session).
- Locally, modes are ignored. The Open plan does not allow sessions.
- Always close your sessions. They charge even when idle.

To go further on your own:

- Split 500 random circuits into 5 jobs, send them inside a local `Batch` and
  look at `batch.details()`.
- Original guides:
  [execution-modes](https://quantum.cloud.ibm.com/docs/en/guides/execution-modes),
  [choose-execution-mode](https://quantum.cloud.ibm.com/docs/en/guides/choose-execution-mode),
  [run-jobs-batch](https://quantum.cloud.ibm.com/docs/en/guides/run-jobs-batch),
  [run-jobs-session](https://quantum.cloud.ibm.com/docs/en/guides/run-jobs-session)
  and
  [execution-modes-faq](https://quantum.cloud.ibm.com/docs/en/guides/execution-modes-faq).
