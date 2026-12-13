# Qiskit Aer and noise models

An exact simulation does not show what you will see on a real processor:
hardware has noise. Qiskit Aer can simulate with a noise model, and it is also
faster than the reference primitives.

You need the simulation lessons from the previous unit: the primitives, PUBs and
`StatevectorEstimator`.

## Exact with Aer

The Aer primitives implement the same interface as the reference ones:
`EstimatorV2` and `SamplerV2` take PUBs and return the same results. They do not
have the options of the IBM service, such as `resilience_level`.

The example: an eight-qubit `efficient_su2` with every angle set to 0.1, and the
observable $Z$ on every qubit. The circuit is transpiled for the simulator.

```python
from qiskit.circuit.library import efficient_su2
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.primitives import EstimatorV2 as Estimator

n_qubits = 8
circuit = efficient_su2(n_qubits)
observable = SparsePauliOp("Z" * n_qubits)
params = [0.1] * circuit.num_parameters
isa_circuit = generate_preset_pass_manager(3, AerSimulator()).run(circuit)
pub = (isa_circuit, observable, params)
exact_value = float(Estimator().run([pub]).result()[0].data.evs)
print(exact_value)
```

```text
0.8870140234256602
```

The exact value is 0.887.

### Place a bet before adding noise

Now a simple noise model: a 2% depolarizing error on every CX. In practice,
two-qubit gates are the dominant source of error. This transpiled circuit has 21
CX gates. The exact value was 0.887. What value will the Estimator return with
noise?

1. 0.887: 2% per gate is not noticeable.
2. Between 0.70 and 0.75.
3. Between 0.50 and 0.60.
4. Close to 0.

```python
from qiskit_aer.noise import NoiseModel, depolarizing_error

noise_model = NoiseModel()
noise_model.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
noisy_estimator = Estimator(options=dict(backend_options=dict(noise_model=noise_model)))
print(round(float(noisy_estimator.run([pub]).result()[0].data.evs), 4))
```

```text
0.7247
```

<details>
<summary>Result</summary>

It was option 2: the result is 0.7247, far from the exact value. A 2% error per
gate looks small, but it adds up over 21 gates. The model is passed to the Aer
primitives through `backend_options`.

</details>

## A quick estimate

Why so much? The depolarizing channel with probability $p$ leaves the state
intact with probability $1 - p$ and, with probability $p$, replaces it with the
fully mixed state:

$$\mathcal{E}(\rho) = (1-p)\,\rho + p\,\frac{\mathbb{1}}{2^n}$$

After $m$ applications, the probability that the state survives is roughly
$(1-p)^m$:

$$P_{\text{survives}} \approx (1-p)^m = 0.98^{21} \approx 0.65$$

This is a pessimistic bound on the damage: the real expectation value came out
at 0.72 because part of the mixed state also contributes to the observable.

**Calculate.** A circuit has 50 CX gates, each with a 1% depolarizing error.
What survival probability do you expect, approximately?

<details>
<summary>Answer</summary>

$0.99^{50} \approx 0.605$. With 100 CX gates it would drop to $\approx 0.37$.

</details>

## The Aer `noise` module

For custom models, `qiskit_aer.noise` has three classes:

- `NoiseModel` holds the whole model.
- `QuantumError` describes quantum channel errors, applied after gates or
  resets, or before measurements.
- `ReadoutError` describes classical readout errors: the probability of
  recording a given value given the true one, $P(\text{recorded} \mid
  \text{true})$.

The shortcut: `NoiseModel.from_backend(...)` builds an approximate model from a
device's calibration data.

```python
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

thermal_model = NoiseModel.from_backend(FakeSherbrooke())
```

There are functions for the most common errors:

| Function                                                                            | Parameters                                 |
| ----------------------------------------------------------------------------------- | ------------------------------------------ |
| `kraus_error` · `mixed_unitary_error` · `coherent_unitary_error`                    | Kraus / unitary matrices and probabilities |
| `pauli_error` · `depolarizing_error`                                                | $[(P, p)]$ · $p$                           |
| `reset_error`                                                                       | $p_0$, $p_1$                               |
| `thermal_relaxation_error`                                                          | $T_1$, $T_2$, time, $p_1$                  |
| `amplitude_damping_error` · `phase_damping_error` · `phase_amplitude_damping_error` | $\lambda$, $\gamma$, $p_1$                 |

## Combining errors

Errors combine with `compose`, `tensor` and `expand`, like operators. An
example: a 5% bit-flip error, $X$ with probability 0.05, and a phase error, $Z$
with the same probability. Composed, they give four possibilities: nothing with
90.25%, $X$ or $Z$ alone with 4.75% each, and both with 0.25%.

```python
from qiskit_aer.noise import pauli_error, ReadoutError

bit_flip = pauli_error([("X", 0.05), ("I", 0.95)])
phase_flip = pauli_error([("Z", 0.05), ("I", 0.95)])
print(bit_flip.compose(phase_flip).probabilities)
print(ReadoutError([[0.95, 0.05], [0.1, 0.9]]))
```

```text
[np.float64(0.0025000000000000005), np.float64(0.0475), np.float64(0.0475), np.float64(0.9025)]
ReadoutError on 1 qubits. Assignment probabilities:
 P(j|0) =  [0.95 0.05]
 P(j|1) =  [0.1 0.9]
```

A `QuantumError` converts to Qiskit channels, such as `Kraus` or `SuperOp`, and
back. A `ReadoutError` is given as a matrix of assignment probabilities: here, a
5% chance of reading 1 when it was 0, and a 10% chance of reading 0 in the
opposite case. Watch out: row $i$ spreads out what is recorded when the true
value is $i$.

## Adding errors to the model

When you add an error you must say which instructions and which qubits it
affects. `add_all_qubit_quantum_error` applies it to that instruction on any
qubit; `add_quantum_error` only on the qubits you give. For two-qubit gates the
order matters: `[0, 1]` is not `[1, 0]`.

After that, `AerSimulator(noise_model=...)` creates a simulator with that noise
and with the model's basis gates. You have to transpile for it.

```python
from qiskit import QuantumCircuit

noise_bit_flip = NoiseModel()
e1 = pauli_error([("X", 0.05), ("I", 0.95)])
noise_bit_flip.add_all_qubit_quantum_error(pauli_error([("X", 0.03), ("I", 0.97)]), "reset")
noise_bit_flip.add_all_qubit_quantum_error(pauli_error([("X", 0.1), ("I", 0.9)]), "measure")
noise_bit_flip.add_all_qubit_quantum_error(e1, ["u1", "u2", "u3"])
noise_bit_flip.add_all_qubit_quantum_error(e1.tensor(e1), ["cx"])

ghz = QuantumCircuit(4)
ghz.h(0)
for q in range(3):
    ghz.cx(q, q + 1)
ghz.measure_all()
sim = AerSimulator(noise_model=noise_bit_flip, seed_simulator=3)
counts = sim.run(generate_preset_pass_manager(3, backend=sim).run(ghz)).result().get_counts()
print(counts["0000"] + counts["1111"])
```

```text
481
```

Without noise, all 1024 shots would come out as `0000` or `1111`; with this
model, only 481 do.

**Think.** You add `depolarizing_error(0.01, 2)` to `"cx"` with
`add_quantum_error(..., [0, 1])`. Does it affect a CX with control 1 and target
0?

<details>
<summary>Answer</summary>

No: the order of the qubits matters. `[0, 1]` and `[1, 0]` are different
entries. To cover every case use `add_all_qubit_quantum_error` or add both.

</details>

## Thermal relaxation

A more realistic model is based on thermal relaxation. Each qubit has two time
constants: $T_1$, for relaxation, and $T_2$, for dephasing, with the condition
$T_2 \le 2\,T_1$.

The error of each instruction depends on its duration: a virtual gate such as
`u1` costs nothing; a measurement, which lasts a microsecond, costs much more.
For a two-qubit gate you combine the error of each qubit with `expand` and add
it with `add_quantum_error`, pair by pair.

```python
import numpy as np
from qiskit_aer.noise import thermal_relaxation_error

T1s = np.array([50e3, 80e3, 120e3, 60e3])
T2s = np.array([40e3, 90e3, 100e3, 70e3])
noise_thermal = NoiseModel()

errors_measure = [thermal_relaxation_error(t1, t2, 1000) for t1, t2 in zip(T1s, T2s)]
errors_cx = [
    [
        thermal_relaxation_error(t1a, t2a, 300).expand(thermal_relaxation_error(t1b, t2b, 300))
        for t1a, t2a in zip(T1s, T2s)
    ]
    for t1b, t2b in zip(T1s, T2s)
]
for j in range(4):
    noise_thermal.add_quantum_error(errors_measure[j], "measure", [j])
    for k in range(4):
        noise_thermal.add_quantum_error(errors_cx[j][k], "cx", [j, k])

sim_t = AerSimulator(noise_model=noise_thermal, seed_simulator=3)
counts_t = sim_t.run(generate_preset_pass_manager(3, backend=sim_t).run(ghz)).result().get_counts()
print(counts_t["0000"] + counts_t["1111"])
```

```text
981
```

With these times the damage is smaller: 981 correct shots out of 1024, against
481 for the bit-flip model. Each model tells a different story about the same
circuit.

## Your turn

Three exercises. Bet on what fraction of the shots of a 6-qubit GHZ stays
correct under depolarizing noise. Find the error probability that leaves about
half of the shots correct. Write the function that builds an asymmetric readout
error.

```exercise
ideal-vs-noisy
halve-error
readout-error
```

## To think about

- In the half-the-shots exercise, the estimate $(1-p)^m$ came out more
  pessimistic than the simulation. Why do you think it underestimates the
  fraction of correct shots?
- In your Ising project, each Trotter step adds CX gates. How do you expect the
  noisy magnetization curve to change as the simulated time advances?

## Summary

- The Aer primitives share the interface of the reference ones and accept a
  noise model in `backend_options`.
- With depolarizing error, $(1-p)^m$ estimates the survival of the state.
- `NoiseModel`, `QuantumError` (`pauli_error`, `depolarizing_error`,
  `thermal_relaxation_error`, ...) and `ReadoutError` build custom models.
- `add_all_qubit_quantum_error` registers an error on all qubits;
  `add_quantum_error`, on given ones; `NoiseModel.from_backend` copies a
  device's calibration.

To go further on your own:

- Vary the depolarizing probability from 0 to 5% and plot the noisy expectation
  value against $(1-p)^{21}$ times the exact value.
- Build the full thermal model from the original guide and compare its GHZ
  counts with those of the bit-flip model.
- Original guides:
  [simulate-with-qiskit-aer](https://quantum.cloud.ibm.com/docs/en/guides/simulate-with-qiskit-aer),
  [build-noise-models](https://quantum.cloud.ibm.com/docs/en/guides/build-noise-models).
