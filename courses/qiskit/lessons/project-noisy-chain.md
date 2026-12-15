# Project: the noisy chain

Up to now your spin chain ran on ideal simulators. This lesson adds noise,
measures how much it biases the magnetization and removes part of that bias with
two mitigation techniques: TREX and zero-noise extrapolation.

You need the previous lessons of this unit and the third unit's project.

## The noisy curve

Put a two-qubit depolarizing error with probability 0.02 on every `cx`. Then
measure the magnetization after 0 to 4 steps of the chain, with and without the
noise.

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.noise import NoiseModel, depolarizing_error
from qiskit_aer.primitives import EstimatorV2


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


n, J, h, dt = 4, 1.0, 0.5, 0.25
M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
pm = generate_preset_pass_manager(1, basis_gates=["cx", "rz", "sx", "x"])
pubs = [(pm.run(trotter(n, J, h, dt, k)), M) for k in range(5)]

noise = NoiseModel()
noise.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
noisy = EstimatorV2(options={"backend_options": {"noise_model": noise}})

ideal = np.array([r.data.evs for r in StatevectorEstimator().run(pubs).result()])
measured = np.array([r.data.evs for r in noisy.run(pubs).result()])
print(np.round(ideal, 4))
print(np.round(measured, 4))
print(np.round(measured / ideal, 4))
```

```text
[1.     0.9689 0.895  0.8173 0.7605]
[1.     0.9121 0.7928 0.6783 0.5867]
[1.     0.9414 0.8858 0.8299 0.7715]
```

The ideal row is the Trotter curve of the third unit's project. The noisy curve
falls below it, and the ratio shrinks by about 6% with each step: the noise
damps the signal by a constant factor per step, so the damping grows
exponentially with depth.

**Calculate.** The ratio keeps falling by 6% per step. Roughly what ratio do you
expect after 10 steps?

<details>
<summary>Answer</summary>

About 0.54, because $0.94^10 approx 0.54$. Half the signal is gone.

</details>

The third unit's `validity_time` judges this curve too. Give it the noisy curve
as `measured` and the exact curve as `reference`. The time it returns is the
point where the noise outgrows your tolerance, and it tells you how many steps
are worth asking of a QPU.

## Two kinds of bias

| Method      | What it corrects             |
| ----------- | ---------------------------- |
| Unmitigated | nothing: the number to beat  |
| TREX        | readout bias                 |
| ZNE         | total bias, by extrapolation |

**TREX** flips random qubits with `X` before the readout and undoes each flip in
the result. A readout bias towards `0` then averages to a uniform shrink of
every $chevron.l Z_i chevron.r$. An empty calibration circuit, measured with the
same flips, measures that shrink, and you divide by it.

**ZNE** runs the circuit at amplified noise and extrapolates back to zero noise.
Folding amplifies it: $U$ becomes $U ( U^(dagger) U )^k$, which does the same
evolution with $2 k + 1$ times the gates. The damping you just measured is
exponential, so you fit a line to the logarithm of the values at factors 1, 3
and 5 and read the intercept.

**Think.** You fold the circuit but transpile it without barriers. What do the
three factors measure?

<details>
<summary>Answer</summary>

The same thing. The transpiler cancels each $U^(dagger) U$ against itself, so
all three circuits end up with the original gates and the fit has nothing to
extrapolate.

</details>

Mitigation aims at the noiseless Trotter value. The difference between that
value and the exact curve is Trotter error, and no technique in this unit
touches it.

```exercise
noisy-curve
noise-bias
trex-by-hand
zne-by-folding
```

## To think about

- Depolarizing noise on `cx` gates is a simple model. What does it miss compared
  with the noise of a fake backend, and how would you check?
- How much of the remaining error do you attribute to noise and how much to
  Trotter? How would you separate them with a measurement?

## Summary

- Gate noise damps the magnetization by a constant factor per step.
- `validity_time` tells you up to which step the noisy curve is still useful.
- TREX corrects readout bias by dividing by an empty calibration circuit.
- ZNE folds the circuit to amplify noise and extrapolates to zero.
- Mitigation targets the Trotter value, not the exact one.

This closes the fifth unit. The next one runs the chain on real hardware.
