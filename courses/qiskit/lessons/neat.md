# Debugging jobs with NEAT

Before you send a large job, check that the circuit and its options make sense.
NEAT, the Noise Analyzer for Estimator, helps you explore how noise can affect
the expectation values you want to measure. It uses classical simulation of
equivalent Clifford circuits, which is much cheaper than trying every
alternative on the QPU. It is an analysis and comparison tool: its results are
not a promise of what the real device will return.

You need the lesson on local testing with fake backends.

## Cliffordize without emptying the circuit

A circuit with arbitrary single-qubit rotations is usually hard to simulate.
NEAT replaces the non-Clifford single-qubit gates with Clifford approximations,
and keeps the two-qubit gates, the number of qubits and the depth.

It keeps a similar structure to study how errors grow, but it is no longer
exactly the original circuit: that approximation is part of the analysis.

## The circuit is analyzed as a PUB

The analysis takes PUBs, with ISA circuits and observables already mapped to the
layout:

1. Transpile the circuit to the target backend and adapt the observable with the
   layout the transpiler produced.
2. Create `Neat` with the backend and convert the PUBs to Clifford with
   `to_clifford`.
3. `ideal_sim` gives a noiseless reference and `noisy_sim` the simulation with
   the backend's noise model, or with one you supply.

### Place a bet before analyzing

A six-qubit mirror circuit: random rotations and CNOT layers, followed by their
inverse. Without noise, every expectation value of $Z$ is exactly $1$. We will
analyze it from one to six layers, on the fake backend Sherbrooke. NEAT gives
one figure: the mean absolute difference between the ideal and the noisy result,
as a percentage. What will it be with six layers?

1. Less than 1%.
2. Around 5%.
3. Between 15% and 20%.
4. More than 90%.

```python
import random
import numpy as np
from qiskit.circuit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.debug_tools import Neat
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

random.seed(10)


def generate_circuit(n_qubits, n_layers):
    angles = [[random.random() for q in range(n_qubits)] for s in range(n_layers)]
    qc = QuantumCircuit(n_qubits)
    qubits = list(range(n_qubits))
    for layer in range(n_layers):
        for q in qubits:
            qc.rz(angles[layer][q], q)
        for q in qubits[::2] if layer % 2 == 0 else qubits[1 : n_qubits - 1 : 2]:
            qc.cx(q, q + 1)
    for layer in range(n_layers)[::-1]:  # the inverse: a mirror circuit
        for q in qubits[::2] if layer % 2 == 0 else qubits[1 : n_qubits - 1 : 2]:
            qc.cx(q, q + 1)
        for q in qubits:
            qc.rz(-angles[layer][q], q)
    return qc


backend = FakeSherbrooke()
pm = generate_preset_pass_manager(backend=backend, optimization_level=0)
isa_qc = pm.run(generate_circuit(6, 3))
obs = ["ZIIIII", "IZIIII", "IIZIII", "IIIZII", "IIIIZI", "IIIIIZ"]
isa_obs = [SparsePauliOp(o).apply_layout(isa_qc.layout) for o in obs]
pubs = [(pm.run(generate_circuit(6, n)), isa_obs) for n in range(1, 7)]

analyzer = Neat(backend)  # no custom model: the backend's
clifford_pubs = analyzer.to_clifford(pubs)
ideal = analyzer.ideal_sim(clifford_pubs, seed_simulator=1)
noisy = analyzer.noisy_sim(clifford_pubs, seed_simulator=1)
for n, (i, r) in enumerate(zip(ideal, noisy), 1):
    print(n, np.round(np.mean(abs(i - r).vals) * 100, 2))
```

```text
1 2.83
2 4.92
3 10.48
4 13.83
5 17.15
6 17.19
```

<details>
<summary>Result</summary>

It was option 3: the mean difference grows with depth, from 2.8% with one layer
to 17.2% with six. We fixed the simulator seed, so the numbers repeat; without
it they would change a little on each run, because the noisy simulation samples.

</details>

## How to read the difference

Compare the ideal value with the noisy one and repeat the analysis at different
depths. If the difference grows with the layers, the circuit is more sensitive
to the noise model. You can also change the model: `analyzer.noise_model`
accepts your own Aer model, for example 2% depolarization on each two-qubit
gate.

That indicator is useful to compare circuits, change resilience levels or pick
noise factors. The Aer simulation does not represent every physical phenomenon
of the QPU and can underestimate the real noise. NEAT saves QPU time on some
exploratory tests; the final result still requires running and measuring your
real circuit.

## Rules of thumb

The guide gives rough rules based on the mean absolute difference between the
ideal and noisy results:

| Mean difference | Suggestion                        |
| --------------- | --------------------------------- |
| > 90%           | mitigation probably will not help |
| < 90%           | PEA will probably improve         |
| < 80%           | ZNE with gate folding too         |

NEAT is also useful to compare strategies: the guide tries five sets of noise
factors for PEA, and the one with the smallest difference, in that case
`[1, 1.5, 2]`, suggests which option to use in the real experiment.

**Think.** NEAT prepares a simulable version of the circuit. What does it keep
when it converts it?

<details data-kind="written" data-id="neat-keeps">
<summary>Answer</summary>

The two-qubit gates, the width and the depth. Some single-qubit gates are
replaced, and the QPU result is not predicted: it is an approximation for
analysis.

- Lists what it keeps: the two-qubit gates, the width and the depth.
- Says some single-qubit gates are replaced.
- Says the result is an approximation for analysis, not a QPU prediction.

</details>

**Think.** The Aer noise model gives a small difference between ideal and noisy.
What conclusion is valid?

<details data-kind="written" data-id="small-difference">
<summary>Answer</summary>

That the model suggests little deviation and is useful to compare options. The
QPU can have noise the model does not include, and the simulation only considers
the modeled errors.

- Concludes the model suggests little deviation and helps compare options.
- Warns the QPU can have noise the model leaves out.
- Says the simulation covers only the modeled errors.

</details>

## What goes wrong

**A difference of 0 can mean that NEAT saw nothing.** Analyze the Ising chain
with a small time step and with a large one:

```python
def chain(dt, steps, n=4, J=1.0, h=0.5):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


for dt in (0.25, 0.9):
    isa = pm.run(chain(dt, steps=4))
    z = [SparsePauliOp(o).apply_layout(isa.layout) for o in ("IIIZ", "IIZI", "IZII", "ZIII")]
    clifford = analyzer.to_clifford([(isa, z)])
    i = analyzer.ideal_sim(clifford, seed_simulator=1)[0]
    r = analyzer.noisy_sim(clifford, seed_simulator=1)[0]
    print(dt, "ideal", abs(i.vals), "difference", round(float(np.mean(abs(i - r).vals) * 100), 2))
```

```text
0.25 ideal [1. 1. 1. 1.] difference 14.21
0.9 ideal [0. 0. 0. 0.] difference 0.0
```

Both circuits have the same gates on the same qubits, so the second is not
noise-free. Its angles round to other Clifford gates, and the ideal value of
every observable becomes 0. Noise shrinks a value towards 0, and a value that is
already 0 cannot shrink. Print the ideal values first, and read the difference
only where they are not 0.

**One circuit can be blind to a whole type of error.** Give NEAT two models with
the same 2% probability. One applies `ZZ` after each two-qubit gate and the
other applies `XX`. Analyze the one-layer mirror circuit with each:

```python
from qiskit_aer.noise import NoiseModel, pauli_error

for error in ("ZZ", "XX"):
    model = NoiseModel()
    model.add_all_qubit_quantum_error(pauli_error([(error, 0.02), ("II", 0.98)]), ["ecr"])
    noisy = Neat(backend, noise_model=model).noisy_sim(clifford_pubs[:1], seed_simulator=1)
    print(error, round(float(np.mean(abs(ideal[0] - noisy[0]).vals) * 100), 2))
```

```text
ZZ 6.35
XX 0.0
```

The `XX` errors are there, but at one layer they never flip a measured $Z$. Try
more than one depth, and observables in more than one basis, before you call a
circuit robust.

**You treat the percentage as a prediction.** The 17.2% at six layers belongs to
the Clifford circuit and the backend's model. Use it to rank options. Do not
subtract it from a QPU result.

```exercise
layers-and-noise
custom-noise-model
suggest-techniques
informative-difference
```

## To think about

- At a time step of 0.9 the chain's ideal values became 0. Which observables
  would you add so that NEAT can still see the noise?
- The difference between ideal and noisy grows with the layers. Which rule of
  thumb would you apply first to a circuit three times as deep?

## Summary

- NEAT analyzes `Estimator` PUBs with ideal and noisy simulations, to explore
  the impact of noise before spending QPU time.
- It cliffordizes single-qubit gates and keeps the structure and depth of the
  circuit.
- The comparison helps pick options: resilience levels or noise factors.
- Read a difference only where the ideal value is not 0, and at more than one
  depth.
- The Aer model is an approximation: validate the result on real hardware.

To go further on your own:

- Repeat the analysis with one and three entangling layers and compare the
  ideal-noisy difference without assuming it predicts the QPU.
- Original guide:
  [debug-qiskit-runtime-jobs](https://quantum.cloud.ibm.com/docs/en/guides/debug-qiskit-runtime-jobs).
