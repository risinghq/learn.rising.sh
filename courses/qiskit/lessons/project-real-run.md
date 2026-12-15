# Project: the real run

This lesson prepares your spin chain for a real processor. You estimate what a
run costs, measure the chain with the runtime `Estimator`, shorten it with
fractional gates, send the time steps in a batch and write a guard that refuses
a run your plan cannot pay for.

Every exercise runs on a fake backend. Send the same code to a real processor
only once the guard allows it.

You need the previous lessons of this unit and the fourth unit's project.

## What a run costs

Each shot lasts the circuit plus the wait before the next shot: the `reset` of
the qubits and the backend's `default_rep_delay`. Schedule the transpiled chain
to get its duration and compare it with the wait.

```python
import math

from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


backend = FakeFez()
pm = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1)
timing = generate_preset_pass_manager(0, target=backend.target, scheduling_method="alap")
wait = backend.target["reset"][(0,)].duration + backend.default_rep_delay
print(f"wait per shot: {wait * 1e6:.0f} us")
for steps in (1, 4, 8):
    isa = timing.run(pm.run(chain(6, 1.0, 0.5, 0.1, steps)))
    duration = isa.estimate_duration(backend.target, unit="s")
    print(steps, f"{duration * 1e6:.1f} us", math.ceil(2 + (duration + wait) * 4000))
```

```text
wait per shot: 252 us
1 1.2 us 4
4 2.7 us 4
8 4.6 us 4
```

The chain lasts a few microseconds and the wait lasts 252. A job of 4000 shots
costs about 4 seconds whatever the depth, plus a fixed 2 seconds of overhead.
The shots and the number of jobs set the bill; the depth sets the noise.

**Calculate.** You send 8 time steps, one job each, with 4000 shots. About how
many seconds of QPU do you use?

<details>
<summary>Answer</summary>

32. Each job costs $ceil.l 2 + 4000 times 252 thin mu s ceil.r = 4$ seconds, and
    $8 times 4 = 32$.

</details>

## Shorter circuits

Your Trotter step is made of `rx` and `rzz`. A processor with fractional gates
runs both directly. Without them, the transpiler turns each `rzz` into two `cz`
and single-qubit rotations. Fractional gates remove those `cz`, so the circuit
is shorter and collects less noise.

## Many time steps

Each time step is an independent circuit. A `Batch` sends them as separate jobs
that the processor can run in any order, and a guard checks the total before any
job leaves:

- the switch to send to real hardware is on;
- the estimated usage fits in what is left of your plan.

**Think.** The usage guard adds 2 seconds per circuit, while a single job with
all the circuits adds 2 seconds once. Why does the guard pay it each time?

<details>
<summary>Answer</summary>

The batch sends one job per time step, and each job pays its own overhead.

</details>

```exercise
qpu-usage
run-on-estimator
fractional-chain
batch-time-steps
usage-guard
```

## To think about

- The bill depends on shots and jobs, and the noise on depth. Which would you
  cut first if a run did not fit your plan?
- A guard reads a fake backend's durations. What could make the real job cost
  more than the estimate?

## Summary

- Each shot costs the circuit plus the wait, and the wait dominates.
- Each job adds a fixed overhead of about 2 seconds.
- Fractional gates run `rx` and `rzz` directly and remove the `cz` gates.
- A `Batch` sends independent time steps as separate jobs.
- A guard sends only when the switch is on and the usage fits the plan.

This closes the sixth unit. The last one shortens the chain further and writes
the report.
