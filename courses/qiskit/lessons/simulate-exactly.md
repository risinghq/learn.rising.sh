# Exact simulation on your computer

Before sending a program to a QPU it pays to test it on a simulator: it is fast
and it lets you debug. The reference primitives, `StatevectorEstimator` and
`StatevectorSampler`, simulate the exact state on your machine, with no account
and no key.

You need the two previous lessons: the primitives and the PUBs.

## The exponential limit

Simulation costs exponentially in the number of qubits: a state vector of $n$
qubits stores $2^n$ complex amplitudes of 16 bytes each. 28 qubits fill 4 GB
with the amplitudes alone, and beyond about 50 no general simulation is
possible.

More memory does not give more exact results: it only allows more qubits or more
speed.

```figure
statevector-memory
```

For large circuits there are two ways out: try smaller versions, or modify them
so that they can be simulated. The next lesson teaches the second one with
Clifford circuits.

| Tool                                            | For                                    |
| ----------------------------------------------- | -------------------------------------- |
| `StatevectorEstimator` and `StatevectorSampler` | small circuits, exact                  |
| Qiskit Aer                                      | larger circuits, with noise, GPU       |
| stabilizer simulator                            | Clifford circuits, thousands of qubits |

## StatevectorEstimator

The circuit has one parameter $theta$ and no measurements. The observable is $I
I + X X - Y Y + Z Z$. It is evaluated at three values of $theta$: $0$, $pi / 6$
and $pi / 2$:

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator

circuit = QuantumCircuit(2)
circuit.ry(Parameter("theta"), 0)
circuit.h(0)
circuit.cx(0, 1)
observable = SparsePauliOp(["II", "XX", "YY", "ZZ"], coeffs=[1, 1, -1, 1])
parameter_values = [[0], [np.pi / 6], [np.pi / 2]]

estimator = StatevectorEstimator()
result = estimator.run([(circuit, observable, parameter_values)]).result()
print(result[0].data.evs)
print(result[0].metadata)
```

```text
[4.         3.73205081 2.        ]
{'target_precision': 0.0, 'circuit_metadata': {}}
```

The three expectation values come out in `data.evs`. The reference primitives
accept abstract circuits: transpiling is optional, although it can help to
optimize.

**Calculate.** Check the first value. With $theta = 0$ the circuit prepares the
Bell state and the observable is $I I + X X - Y Y + Z Z$.

<details>
<summary>Answer</summary>

For the Bell state, $chevron.l X X chevron.r = 1$, $chevron.l Y Y chevron.r = -
1$ and $chevron.l Z Z chevron.r = 1$: $1 + 1 - ( - 1 ) + 1 = 4$.

</details>

### Before you run, bet

By default, the reference Estimator does the exact calculation. A real
experiment uses a finite number of shots and that leaves a statistical error. If
we ask for `precision=0.05` in `run`, what will the three values look like?

1. Identical to the exact ones: 4, 3.73 and 2.
2. Close to the exact ones but different: the error will be of the order of
   0.05.
3. Much further off the larger $theta$ is.
4. All zero.

```python
estimator = StatevectorEstimator(seed=1)
noisy = estimator.run([(circuit, observable, parameter_values)], precision=0.05).result()
print(noisy[0].data.evs)
```

```text
[4.01727921 3.77313171 2.01652185]
```

<details>
<summary>Result</summary>

It was option 2: they come out close to the exact ones, with errors of a few
hundredths. The `precision` argument introduces the sampling noise a real
experiment would have. It is set in `run`, for all PUBs or PUB by PUB.

</details>

### What `precision` adds

`precision` does not simulate shots. It adds a Gaussian draw with standard
deviation `precision` to each exact value. Over 4,000 runs at `precision=0.05`
the spread was 0.0502 at $chevron.l Z chevron.r = 1$ and 0.0499 at $chevron.l Z
chevron.r = 0$: the same width everywhere.

Real shots behave differently. Each shot reads $+1$ or $-1$, so the average of
$N$ shots spreads by $sqrt(1 - chevron.l Z chevron.r^2) / sqrt(N)$. The spread
shrinks to zero at an eigenstate, where every shot gives the same answer, and
the average can never leave $[-1, 1]$. Move the slider to $1$:

```figure
precision-noise
```

Near the middle the two agree, which is why `precision` is a fair stand-in for a
typical state. At an eigenstate, half of the noisy runs report a value above 1,
which no measurement can give.

## StatevectorSampler

With `Sampler` the circuit must include measurements. You can send several PUBs
at once and each one has its own result. `get_bitstrings` returns the strings in
the order they were measured. `get_counts` returns the tally:

```python
from qiskit.primitives import StatevectorSampler

circuit = QuantumCircuit(2)
circuit.h(0)
circuit.cx(0, 1)
circuit.measure_all()
sampler = StatevectorSampler(seed=5)
result = sampler.run([circuit, circuit]).result()
data = result[1].data
print(len(data.meas.get_bitstrings()), data.meas.get_counts())
sampler.run([circuit, circuit], shots=128)
sampler.run([(circuit, None, 123), (circuit, None, 456)])
```

```text
1024 {'11': 489, '00': 535}
```

Shots are set with `shots` for all PUBs, or per PUB as the third element of the
tuple. The `None` is a placeholder because there are no parameters. If you
indicate nothing, you get 1024.

**Think.** In `sampler.run([(qc1, None, 100), (qc2, None, 300)], shots=50)`, how
many shots does `qc2` get?

<details data-kind="number" data-answer="300">
<summary>Answer</summary>

It gets 300. What the PUB specifies takes priority over the global `shots`.

</details>

## What each qubit costs

A GHZ state on $n$ qubits, run once through each primitive on a laptop with 30
GB of memory. Peak memory includes about 90 MB for Python itself:

| Qubits | Vector | Estimator time | Estimator peak | Sampler time | Sampler peak |
| -----: | -----: | -------------: | -------------: | -----------: | -----------: |
|     16 |   1 MB |        0.029 s |          92 MB |       0.50 s |       347 MB |
|     18 |   4 MB |        0.065 s |         101 MB |    1.7–6.1 s |     1,253 MB |
|     20 |  16 MB |         0.30 s |         137 MB |       9–45 s |     5,261 MB |
|     22 |  64 MB |          1.1 s |         280 MB |            — |            — |
|     24 | 256 MB |          4.4 s |         854 MB |            — |            — |

The Estimator follows the vector: two more qubits, four times the time and
memory. At 24 qubits it peaks at about three times the vector, so a machine with
4 GB stops near 26 qubits, not 28.

The Sampler is far worse, and the shots do not explain it: 1 shot and 1,024
shots cost the same. Before it draws, Qiskit turns every one of the $2^n$
outcomes into a text label such as `'0110…'` and samples from that list. At 20
qubits that is a million strings of 20 characters, 5 GB for a 16 MB state. To
read many qubits, ask the Estimator for the observables you need instead of
sampling every bitstring.

## What goes wrong

**`precision` reports values no measurement can give.** The state $| 0
chevron.r$ is an eigenstate of $Z$, so every real shot reads $+1$. A seeded
Estimator also repeats its draw on every `run`:

```python
zero = QuantumCircuit(1)
z = SparsePauliOp("Z")
seeded = StatevectorEstimator(seed=3)
print([float(seeded.run([(zero, z)], precision=0.05).result()[0].data.evs) for _ in range(3)])
```

```text
[1.102045956069259, 1.102045956069259, 1.102045956069259]
```

$chevron.l Z chevron.r = 1.10$ is impossible, and averaging the three runs does
not remove the error, because it is the same draw three times. Use one unseeded
Estimator for repeated runs, or the Sampler when the noise must be real.

**A Sampler with no measurements returns nothing.** The run succeeds and the
result is empty. The only sign is a `UserWarning` on stderr:

```python
bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
print(StatevectorSampler().run([bell]).result()[0].data)
```

```text
DataBin()
```

**A measurement in the middle of the circuit fails.** The reference Sampler
measures once, at the end:

```python
mid = QuantumCircuit(2, 2)
mid.h(0)
mid.measure(0, 0)
mid.cx(0, 1)
mid.measure(1, 1)
try:
    StatevectorSampler().run([mid]).result()
except Exception as error:
    print(type(error).__name__, error)
```

```text
QiskitError 'StatevectorSampler cannot handle mid-circuit measurements'
```

Qiskit Aer runs circuits with mid-circuit measurements.

```exercise
exact-values
set-precision
four-pubs
shot-noise
```

## To think about

- If exact simulation gives the perfect value, what is the use of simulating
  with sampling noise before going to a QPU?
- If you multiply the shots by four, what happens to the error? Bet and check it
  with your `errors_by_shots` function.
- `precision` and real shots agree near $chevron.l Z chevron.r = 0$. For which
  kinds of circuits would the difference near $plus.minus 1$ change a
  conclusion?
- The Sampler's cost does not depend on the shots. What would a sampler have to
  do differently to cost only as much as the shots it draws?

## Summary

- Classical simulation has an exponential limit: each qubit doubles the memory.
  28 qubits fill 4 GB with amplitudes, and Qiskit peaks at about three times
  that.
- `StatevectorEstimator` computes exact values. `precision=` adds Gaussian noise
  of the same width at every value, unbounded, and a seed repeats it.
- `StatevectorSampler` builds a label for every outcome, so its cost follows
  $2^n$ and not the shots. Without measurements it returns an empty `DataBin`.
- `StatevectorSampler` samples with global shots or per-PUB shots:
  `(circuit, None, 123)`.
- The reference primitives accept abstract circuits: transpiling is optional.

To go further on your own:

- Sweep `theta` from 0 to $2 pi$ with 50 values in a single PUB and plot
  $chevron.l O chevron.r$.
- Measure the Sampler at 20 qubits with `qargs` on two qubits only, using
  `Statevector.sample_counts`, and compare its time with the table above.
- Original guides:
  [simulate-with-qiskit-sdk-primitives](https://quantum.cloud.ibm.com/docs/en/guides/simulate-with-qiskit-sdk-primitives),
  [debugging-tools](https://quantum.cloud.ibm.com/docs/en/guides/debugging-tools).
