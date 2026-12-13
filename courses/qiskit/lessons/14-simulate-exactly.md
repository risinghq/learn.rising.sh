# Exact simulation on your computer

Before sending a program to a QPU it pays to test it on a simulator: it is fast
and it lets you debug. The reference primitives, `StatevectorEstimator` and
`StatevectorSampler`, simulate the exact state on your machine, with no account
and no key.

You need the two previous lessons: the primitives and the PUBs.

## The exponential limit

Simulation costs exponentially in the number of qubits: a state vector of $n$
qubits stores $2^n$ complex amplitudes. With 4 GB of memory you reach about 27
qubits, and beyond about 50 no general simulation is possible.

More memory does not give more exact results: it only allows more qubits or more
speed.

```figure
14-simulate-exactly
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

The circuit has one parameter $\theta$ and no measurements. The observable is
$II + XX - YY + ZZ$. It is evaluated at three values of $\theta$: $0$, $\pi/6$
and $\pi/2$:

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

**Calculate.** Check the first value. With $\theta = 0$ the circuit prepares the
Bell state and the observable is $II + XX - YY + ZZ$.

<details>
<summary>Answer</summary>

For the Bell state, $\langle XX\rangle = 1$, $\langle YY\rangle = -1$ and
$\langle ZZ\rangle = 1$: $1 + 1 - (-1) + 1 = 4$.

</details>

### Before you run, bet

By default, the reference Estimator does the exact calculation. A real
experiment uses a finite number of shots and that leaves a statistical error. If
we ask for `precision=0.05` in `run`, what will the three values look like?

1. Identical to the exact ones: 4, 3.73 and 2.
2. Close to the exact ones but different: the error will be of the order of
   0.05.
3. Much further off the larger $\theta$ is.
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

<details>
<summary>Answer</summary>

300. What the PUB specifies takes priority over the global `shots`.

</details>

## Your turn

Three exercises: bet the exact expectation values of the lesson, adjust the
precision so that the sampling error is small but not zero, and estimate a
probability with several shot counts in a single call to `run`.

```exercise
exact-values
set-precision
four-pubs
```

## To think about

- If exact simulation gives the perfect value, what is the use of simulating
  with sampling noise before going to a QPU?
- If you multiply the shots by four, what happens to the error? Bet and check it
  with your `errors_by_shots` function.

## Summary

- Classical simulation has an exponential limit: 4 GB of memory reach about 27
  qubits.
- `StatevectorEstimator` computes exact values. `precision=` adds sampling
  noise.
- `StatevectorSampler` samples with global shots or per-PUB shots:
  `(circuit, None, 123)`.
- The reference primitives accept abstract circuits: transpiling is optional.

To go further on your own:

- Sweep `theta` from 0 to $2\pi$ with 50 values in a single PUB and plot
  $\langle O\rangle$.
- Compare the time of `StatevectorSampler` for a GHZ of 10, 15 and 20 qubits.
- Original guides:
  [simulate-with-qiskit-sdk-primitives](https://quantum.cloud.ibm.com/docs/en/guides/simulate-with-qiskit-sdk-primitives),
  [debugging-tools](https://quantum.cloud.ibm.com/docs/en/guides/debugging-tools).
