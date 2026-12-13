# Inputs and outputs: PUBs and broadcasting

`run` takes a list of tuples. Each tuple is a PUB, a primitive unified bloc: the
basic unit of work. This lesson is about what goes inside each tuple, how the
shapes of arrays combine, and how to read what comes back.

You need the previous lesson: what `Estimator` and `Sampler` do, and what a
`SparsePauliOp` is.

## What a PUB carries

- An `Estimator` PUB has up to four elements: the circuit, which may have
  parameters; an array of observables; the parameter values, if needed; and,
  optionally, the precision.

  ```text
  (circuit, observables, parameters, precision)
  ```

- A `Sampler` PUB has up to three: the circuit, which must include measurements;
  the parameter values; and, optionally, the number of shots.

  ```text
  (circuit, parameters, shots)
  ```

```text
estimator.run([pub1, pub2, ...])
```

One important detail. If two commuting observables go in different PUBs with the
same circuit, they are not measured together: each PUB stands for a measurement
basis and needs its own measurements. To estimate them with the same
measurement, put them in the same PUB:

- `[(qc, "ZZ"), (qc, "ZI")]` are two measurement rounds.
- `[(qc, ["ZZ", "ZI"])]` is a single round that serves both.

## Broadcasting

Observables and parameter values combine with the same broadcasting rules as
NumPy. Shapes are compared from right to left. Two dimensions are compatible if
they are equal or if one of them is 1. If an array has fewer dimensions, it is
padded with ones on the left. The result takes the larger size in each
dimension:

| A        | B           | result                     |
| -------- | ----------- | -------------------------- |
| `(5,)`   | `()`        | `(5,)`                     |
| `(5,)`   | `(5,)`      | `(5,)`, element by element |
| `(1, 6)` | `(4, 1)`    | `(4, 6)`, outer product    |
| `(3, 6)` | `(2, 3, 1)` | `(2, 3, 6)`                |
| `(5,)`   | `(3,)`      | error: incompatible        |

`Estimator` returns one expectation value for each element of the resulting
shape.

Be careful about what counts as one element. A `SparsePauliOp` is a single
element, however many terms it has: its shape is `()`. A list of three has shape
`(3,)`: three observables, three expectation values. And a list of one-element
lists has shape `(3, 1)`, the column that combines with the parameters as an
outer product:

```python
from qiskit.quantum_info import SparsePauliOp

a = SparsePauliOp.from_list([("XX", 1), ("XY", 1), ("IZ", 1)])  # shape ()
b = [SparsePauliOp("XX"), SparsePauliOp("XY"), SparsePauliOp("IZ")]  # shape (3,)
c = [[SparsePauliOp("XX")], [SparsePauliOp("XY")], [SparsePauliOp("IZ")]]  # shape (3, 1)
```

And another thing: the parameter values carry a last axis with the size of the
number of parameters of the circuit. With a single parameter, five values are
written with shape `(5, 1)`, whose broadcast shape is `(5,)`.

### Before you run, bet

A three-qubit circuit with a parameter `a`. The observables go as a column of
four, shape `(4, 1)`. The parameter values are six, in a row, shape `(1, 6)`.
What shape does `evs` have?

1. `(4, 6)`
2. `(6, 4)`
3. `(24,)`
4. Error: they are incompatible

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.primitives import StatevectorEstimator

circ = QuantumCircuit(3)
circ.ry(Parameter("a"), 0)
circ.cx(0, 1)
circ.cx(1, 2)
estimator = StatevectorEstimator()

obs_pairwise = [SparsePauliOp(p) for p in ["III", "XXX", "YYY", "ZZZ", "XYZ"]]
r1 = estimator.run([(circ, obs_pairwise, np.linspace(0, 1, 5)[:, None])]).result()
obs_column = [[SparsePauliOp(p)] for p in ["III", "XXX", "YYY", "ZZZ"]]
r2 = estimator.run([(circ, obs_column, np.linspace(0, 1, 6)[None, :, None])]).result()
print(r1[0].data.evs.shape, r2[0].data.evs.shape)
```

```text
(5,) (4, 6)
```

<details>
<summary>Result</summary>

It was option 1: `(4, 6)`. The first `run` pairs five observables with five
values, one to one: shape `(5,)`. The second combines each of the four
observables with each of the six values: outer product, shape `(4, 6)`. All in
one call: this is how huge sweeps are done efficiently.

</details>

**Think.** The parameter values have shape `(10, 2)`, ten sets of two
parameters, and the observables `(3, 1)`. What shape does `evs` have?

<details>
<summary>Answer</summary>

`(3, 10)`. The last dimension of the parameters runs over the parameters of the
circuit, so their broadcast shape is `(10,)`. And `(3, 1)` with `(10,)` gives
`(3, 10)`.

</details>

## The structure of the output

When a job finishes it returns a `PrimitiveResult`: a list with one `PubResult`
for each PUB sent. Each `PubResult` has `data` and `metadata`:

```text
PrimitiveResult
├── PubResult[0]
│   ├── data     → evs, stds      (Estimator)
│   │            → meas, c, ...   (Sampler: one BitArray per register)
│   └── metadata → shots, target_precision, ...
├── PubResult[1]
└── ...
```

For `Estimator`, `data.evs` are the expectation values and `data.stds` their
standard deviations, with the shape of the PUB. For `Sampler`, `data` holds one
`BitArray` for each classical register of the circuit, reachable by its name.
`measure_all` creates the register `meas`. `QuantumCircuit(2, 2)` creates one
called `c`. The `metadata` depends on the implementation: the shots used, for
example.

**Think.** You run a circuit made with `QuantumCircuit(2, 2)`, without
`measure_all`. How do you read the counts?

<details>
<summary>Answer</summary>

`result[0].data.c.get_counts()`. The two-bit classical register is called `c`.
`meas` only exists if you used `measure_all`.

</details>

## BitArray

`BitArray` stores the shots in order, packed as bytes: one row per shot and one
column per byte. Here, a ten-qubit GHZ with two registers: `alpha`, with qubit
0, and `beta`, with the other nine:

```python
from qiskit import QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler

circuit = QuantumCircuit(
    QuantumRegister(10),
    alpha := ClassicalRegister(1, "alpha"),
    beta := ClassicalRegister(9, "beta"),
)
circuit.h(0)
circuit.cx(range(0, 9), range(1, 10))
circuit.measure([0], alpha)
circuit.measure(range(1, 10), beta)
data = StatevectorSampler(seed=11).run([circuit]).result()[0].data
print(data.alpha.array.shape, data.beta.array.shape)
print(data.beta.get_counts())
```

```text
(1024, 1) (1024, 2)
{'000000000': 532, '111111111': 492}
```

`beta` takes two bytes per shot. `get_counts` and `get_bitstrings` convert to
strings when needed.

Arrays are much faster than dictionaries, so it pays to postprocess directly
with `BitArray`. You can postselect, trim bits or shots, compute expectation
values of diagonal operators and join registers:

```python
mask = data.alpha.array == 1
print(data.beta[mask[:, 0]].get_counts())
print(data.beta.slice_bits([0, 1, 2]).get_counts())
print(data.beta.slice_shots([0, 1, 2, 3, 4]).num_shots)
print(data.beta.expectation_values([SparsePauliOp("Z" * 9)]))
from qiskit.primitives import BitArray

print(BitArray.concatenate_bits([data.alpha, data.beta]).num_bits)
```

```text
{'111111111': 492}
{'000': 532, '111': 492}
5
[0.0390625]
10
```

The first line postselects the shots where `alpha` was 1: only `111111111`
remains. Then `slice_bits` trims `beta` to three bits, `slice_shots` keeps five
shots, `expectation_values` computes $\langle Z^{\otimes 9}\rangle$ over the
samples and `concatenate_bits` joins the two registers into a ten-bit
`BitArray`.

## Your turn

Three exercises: bet the shapes of the two sweeps of the lesson, fix the shape
of some observables so that `evs` comes out `(3, 10)`, and compute the
probability of measuring 1 by postprocessing a `BitArray` without dictionaries.

```exercise
result-shapes
observables-3x10
probability-one
```

## To think about

- Explain in your own words why observables of shape `(3, 1)` and parameters of
  shape `(10,)` give `(3, 10)` and not `(10, 3)`.
- You want to estimate `ZZ` and `ZI` of the same circuit. Would you put them in
  the same PUB or in different PUBs? Why?

## Summary

- An `Estimator` PUB carries circuit, observables, parameters and precision.
- A `Sampler` PUB carries circuit, parameters and shots.
- Observables and parameters combine with the NumPy broadcasting rules.
- The output is a `PrimitiveResult` with one `PubResult` per PUB. In `data` you
  find `evs` and `stds`, or one `BitArray` per register.

To go further on your own:

- Reproduce the example of the guide with observables of shape `(3, 1)` and ten
  sets of two parameters, and plot each row of `evs`.
- Postselect a five-qubit GHZ keeping the shots where qubit 0 measured 0, using
  only `BitArray`.
- Original guide:
  [primitive-input-output](https://quantum.cloud.ibm.com/docs/en/guides/primitive-input-output).
