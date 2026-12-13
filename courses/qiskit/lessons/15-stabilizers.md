# Clifford circuits: simulating hundreds of qubits

There is a restricted class of circuits that a classical computer simulates
efficiently: stabilizer circuits, or Clifford circuits. With them you reach
hundreds or thousands of qubits, far beyond the limit of about 50 of the state
vector.

You need the previous lessons of the unit and Qiskit Aer, which already comes
with `rising`.

## What is Clifford

One definition: circuits that only use `cx`, `h`, `s` and measurements. With `h`
and `s` you build the Pauli rotations with angles that are multiples of $\pi/2$,
up to a global phase, so these count too:

$$R_{x,y,z}(\theta), \quad \theta \in \left\{0,\; \tfrac{\pi}{2},\; \pi,\; \tfrac{3\pi}{2}\right\}$$

They are central circuits in quantum error correction.

**Think.** A circuit has `h(0)`, `rz(π/4, 0)` and `cx(0, 1)`. Can you simulate
it with the `stabilizer` method?

<details>
<summary>Answer</summary>

No: $\pi/4$ is not a multiple of $\pi/2$, so `rz(π/4)`, like the `t` gate, is
not Clifford and the simulator rejects it. For a few `t` gates there is the
`extended_stabilizer` method, which is approximate.

</details>

## What they are for

Suppose you run a hundred-qubit circuit on a quantum computer. How do you know
whether it behaved well? Simulating it by brute force is impossible. But if you
modify it to be Clifford, you can simulate it and compare: if the hardware
reproduces the Clifford version well, you gain confidence in the original
experiment.

## Five hundred qubits

An `efficient_su2` of 500 qubits is impossible to simulate in general. But it
has parameters: if all the angles are multiples of $\pi/2$, the circuit is
Clifford.

### Before you simulate, bet

We sample it 1024 times with Aer's `stabilizer` method. Among those 1024 strings
of 500 bits, how many will be distinct?

1. Two: only `0...0` and `1...1`.
2. A few dozen.
3. All 1024: every one distinct.
4. None: the simulator fails.

```python
import numpy as np
from qiskit.circuit.library import efficient_su2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.primitives import SamplerV2 as Sampler

circuit = efficient_su2(500)
measured = circuit.copy()
measured.measure_all()
rng = np.random.default_rng(1234)
params = rng.choice([0, np.pi / 2, np.pi, 3 * np.pi / 2], size=circuit.num_parameters)

sampler = Sampler(seed=1, options=dict(backend_options=dict(method="stabilizer")))
pm = generate_preset_pass_manager(1, AerSimulator(method="stabilizer"))
counts = sampler.run([(pm.run(measured), params)]).result()[0].data.meas.get_counts()
print(len(counts), len(next(iter(counts))))
```

```text
1024 500
```

<details>
<summary>Result</summary>

It was option 3: all 1024 strings are distinct, each of 500 bits, in a few
seconds. A Clifford state can have an enormous distribution, not just two
strings like a GHZ. The state vector would have asked for $2^{500}$ amplitudes.

</details>

Aer's `SamplerV2` takes the method through `backend_options`, and the circuit is
transpiled for the simulator with `generate_preset_pass_manager`.

## Noise, Pauli only

The stabilizer simulator also supports noise, but only channels that are
mixtures of Paulis: the depolarizing error, Pauli errors, reset and readout
errors. A Kraus channel such as amplitude damping cannot be written that way and
Aer rejects it with an `AerError`.

This model adds a 2% depolarizing error to each `cx` and a 5% flip on each
measured bit. On a 20-qubit GHZ:

```python
from qiskit import QuantumCircuit
from qiskit_aer.noise import NoiseModel, depolarizing_error, ReadoutError

noise_model = NoiseModel()
noise_model.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
noise_model.add_all_qubit_readout_error(ReadoutError([[0.95, 0.05], [0.05, 0.95]]))

ghz = QuantumCircuit(20)
ghz.h(0)
for k in range(19):
    ghz.cx(k, k + 1)
ghz.measure_all()
pm = generate_preset_pass_manager(1, AerSimulator(method="stabilizer"))

ideal = Sampler(seed=1, options=dict(backend_options=dict(method="stabilizer")))
print(ideal.run([pm.run(ghz)], shots=1024).result()[0].data.meas.get_counts())

noisy = Sampler(
    seed=1, options=dict(backend_options=dict(method="stabilizer", noise_model=noise_model))
)
counts = noisy.run([pm.run(ghz)], shots=1024).result()[0].data.meas.get_counts()
print(
    len(counts),
    "distinct strings; the two most frequent:",
    sorted(counts.items(), key=lambda kv: -kv[1])[:2],
)
```

```text
{'11111111111111111111': 506, '00000000000000000000': 518}
382 distinct strings; the two most frequent: [('00000000000000000000', 155), ('11111111111111111111', 132)]
```

Without noise only the two perfect strings come out. With noise 382 distinct
ones appear, but the two perfect ones still win.

## Stabilizer Estimator

`Estimator` works the same way. We compute the expectation value of $Z$ on each
of the 500 qubits of the previous circuit. Because of the structure of
stabilizer states, each expectation value of a Pauli is $-1$, $0$ or $+1$:

$$\langle P\rangle \in \{-1,\, 0,\, +1\}$$

```python
from qiskit.quantum_info import SparsePauliOp
from qiskit_aer.primitives import EstimatorV2 as Estimator

estimator = Estimator(options=dict(backend_options=dict(method="stabilizer")))
pub = (pm.run(circuit), SparsePauliOp("Z" * 500), params)
print(float(estimator.run([pub]).result()[0].data.evs))
```

```text
0.0
```

## Your turn

Three exercises: simulate a 100-qubit GHZ, impossible with a state vector; fix a
circuit that the simulator rejects by changing only the angle of one rotation;
and write the function that rounds the angles of a circuit to multiples of
$\pi/2$ to get its Clifford version.

```exercise
ghz-100
clifford-rz
to-clifford
```

## To think about

- Why can a rotation of $\pi/2$ be simulated with five hundred qubits and one of
  $\pi/4$ cannot, with the same method?
- Your QPU reproduces the Clifford version of a 100-qubit circuit well. What do
  you know about the original circuit from that, and what do you not know?

## Summary

- A Clifford circuit uses `h`, `s`, `cx` and measurements. Rotations with angles
  that are multiples of $\pi/2$ count too.
- It is simulated efficiently: hundreds or thousands of qubits.
- In Aer you ask for it with `method="stabilizer"` and it only supports Pauli
  noise.
- It serves to verify hardware and it is central to error correction.

To go further on your own:

- Simulate a 1000-qubit GHZ with `method="stabilizer"` and check that only
  `0...0` and `1...1` appear.
- Add a `t` gate to the circuit and try `method="extended_stabilizer"`.
- Original guide:
  [simulate-stabilizer-circuits](https://quantum.cloud.ibm.com/docs/en/guides/simulate-stabilizer-circuits).
