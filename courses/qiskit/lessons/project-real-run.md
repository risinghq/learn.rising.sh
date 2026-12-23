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

About 32. Each job costs $ceil.l 2 + 4000 times 252 thin mu s ceil.r = 4$
seconds, and $8 times 4 = 32$.

</details>

## Shorter circuits

Your Trotter step is made of `rx` and `rzz`. A processor with fractional gates
runs both directly. Without them, the transpiler turns each `rzz` into two `cz`
and single-qubit rotations. Fractional gates remove those `cz`, so the circuit
is shorter and collects less noise.

The order of the links matters too. `chain` applies them from left to right, and
each one waits for the previous one because they share a qubit. Links that share
no qubit can run at once: first the odd ones, then the even ones. This is the
brickwork order. It changes the Trotter error a little, not the number of gates.

Compare both orders, and run them with the noise of `FakeFez`. A precision of
0.016 takes about 4000 shots and one of 0.004 about 62 500.

```python
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit_aer.primitives import EstimatorV2


def brickwork(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for first in (1, 0):
            for i in range(first, n - 1, 2):
                qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / 6) for i in range(6)], num_qubits=6)
estimator = EstimatorV2.from_backend(backend, options={"run_options": {"seed_simulator": 1}})
for steps in (1, 4, 8):
    for build in (chain, brickwork):
        qc = build(6, 1.0, 0.5, 0.1, steps)
        isa = pm.run(qc)
        layers = isa.depth(lambda gate: gate.operation.num_qubits == 2)
        duration = timing.run(isa).estimate_duration(backend.target, unit="s")
        pub = (isa, M.apply_layout(isa.layout))
        noisy = [
            float(estimator.run([pub], precision=p).result()[0].data.evs) for p in (0.016, 0.004)
        ]
        exact = Statevector(qc).expectation_value(M).real
        print(
            steps,
            build.__name__,
            isa.count_ops()["cz"],
            layers,
            f"{duration * 1e6:.1f} us",
            end=" ",
        )
        print(f"{exact:.3f}", *(f"{value:.3f}" for value in noisy))
```

```text
1 chain 10 10 1.2 us 0.995 0.980 0.976
1 brickwork 10 4 0.5 us 0.995 0.980 0.976
4 chain 40 22 2.7 us 0.932 0.864 0.860
4 brickwork 40 16 2.0 us 0.932 0.864 0.860
8 chain 80 38 4.6 us 0.829 0.707 0.703
8 brickwork 80 32 3.9 us 0.829 0.707 0.703
```

The columns are the steps, the order, the `cz` gates, the layers of `cz`, the
duration, the exact ⟨M⟩ and the noisy ⟨M⟩ at each precision. Brickwork saves six
layers and 0.7 µs in every row.

## Many time steps

Each time step is an independent circuit. A `Batch` sends them as separate jobs
that the processor can run in any order, and a guard checks the total before any
job leaves:

- the switch to send to real hardware is on;
- the estimated usage fits in what is left of your plan.

**Think.** The usage guard adds 2 seconds per circuit, while a single job with
all the circuits adds 2 seconds once. Why does the guard pay it each time?

<details data-kind="written" data-id="guard-overhead">
<summary>Answer</summary>

The batch sends one job per time step, and each job pays its own overhead.

- Says the batch sends one job per time step.
- Says each job pays the 2 second overhead on its own.

</details>

The difference is large here. Eight jobs of 4000 shots cost 8 × 4 = 32 seconds.
One job with the eight circuits costs $2 + 8 times 4000 times 252 thin mu s$,
about 10 seconds, so 11 after rounding up. The batch buys something else: each
step comes back on its own, and a step that fails does not take the others with
it. For a run this short, one job is the better deal. Send a batch when a single
job would come close to the time limit, or when you want the first steps early.

## What goes wrong

**More shots do not remove the bias.** At 4 steps the exact value is 0.932. With
4000 shots you get 0.864, and with 62 500 you get 0.860. The second run uses
about 18 seconds instead of 3 and is no closer. The shots shrink the statistical
error. The gates cause the rest, and only fewer gates or error mitigation reduce
it. Before you pay for shots, compare the statistical error with the bias.

**The simulator does not charge for waiting.** In the table, both orders give
the same noisy value although brickwork is shorter. The noise model adds an
error to each gate, and both circuits have the same gates. A qubit that waits
while its neighbors work collects no error here, because the circuit has no
`delay` instructions. A real qubit loses coherence while it waits. Equal results
on a fake backend do not mean equal results on the processor.

**The estimate ignores what you turn on later.** The guard counts the shots of
your circuits. Error mitigation runs more of them: ZNE repeats the circuit at
several noise levels, and TREX adds calibration circuits. Estimate again when
you change an option, and set `max_execution_time` so a wrong estimate stops the
job instead of spending the plan.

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
- The brickwork order runs links in parallel: the same gates in fewer layers.
- A `Batch` sends independent time steps as separate jobs, and each one pays the
  overhead. One job with all the circuits is cheaper.
- More shots reduce the statistical error, not the bias of the gates.
- A guard sends only when the switch is on and the usage fits the plan.

This closes the sixth unit. The last one shortens the chain further and writes
the report.
