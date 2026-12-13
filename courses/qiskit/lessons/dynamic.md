# Dynamic circuits on IBM hardware

You know how to write circuits with `if`, `switch`, `for` and `while`. Now:
which part of that a real processor runs, with which instructions and under
which limits.

You need the classical control constructs from the previous lesson.

## What the hardware supports

On IBM QPUs, for now, only the `if` instruction runs, with its `else`. And there
is a cost: measuring mid-circuit and processing the classical logic often takes
longer than a two-qubit gate, time that can cancel the advantage of a shallower
circuit.

| Construct          | On IBM QPUs |
| ------------------ | ----------- |
| `if_test` / `else` | yes         |
| `switch`           | no          |
| `for_loop`         | no          |
| `while_loop`       | no          |

To see which processors support dynamic circuits, filter the service:

```python no-run
service.backends(dynamic_circuits=True)
```

## Measuring mid-circuit

A mid-circuit measurement has different needs from a final one: its duration
matters, because while it lasts the other qubits wait. Since client version 0.43
there is `MidCircuitMeasure`, optimized for measuring mid-circuit. You add it
with `append`.

```python
from qiskit import QuantumCircuit
from qiskit_ibm_runtime.circuit import MidCircuitMeasure

circ = QuantumCircuit(2, 2)
circ.x(0)
circ.append(MidCircuitMeasure(), [0], [0])
print(circ.count_ops())
```

```text
OrderedDict({'x': 1, 'measure_2': 1})
```

It maps to the backend instruction `measure_2`, which not every processor has:
look for it in `backend.target` or in `supported_instructions`. And remember
that you need at least one classical register, and that `Estimator` ignores
measurements.

## `store` on hardware

Since 0.47 you can use `store` on hardware to keep a classical expression that
you reuse. One important detail: the stored value lives in memory only during
execution. It is not copied to the result. If you store a register in `temp`,
the `if` works as you expect, but when the run ends, `temp` shows up as zero in
the data you receive.

```python no-run
qc.store(temp, creg)
with qc.if_test((temp, 0b001)):  # works during execution
    ...
job.result()[0].data.temp  # is 0: it is not returned
```

## Limits

The control electronics have little memory, so there is a limit on `if`
instructions. What counts are the _broadcasts_: each time new measurement data
is sent to the control logic to evaluate a condition.

```python no-run
c0 = ClassicalRegister(3)
c1 = ClassicalRegister(5)
with circuit.if_test((c0, 1)):
    ...  # broadcast 1: 3 bits
with circuit.if_test((c0, 3)):
    ...  # same broadcast (c0 did not change)
with circuit.if_test((c1[2], 1)):
    ...  # broadcast 2: 1 bit
```

Two `if`s on the same register, with no measurement in between, are a single
broadcast. For reference: broadcasting 60 bits each time fits about 300
broadcasts per job; broadcasting a single bit, about 2400.

Other restrictions:

| Restriction                | Example                                                               |
| -------------------------- | --------------------------------------------------------------------- |
| operand ≤ 32 bits          | `if_test((cr, 15))` with a 50-bit `cr` no · `if_test((cr[5], 1))` yes |
| no nesting                 | an `if` inside an `if` no                                             |
| no reset or measure inside | `with if_test(...): qc.measure(...)` no                               |
| no arithmetic              | adding registers no                                                   |

And if you send OpenQASM 3, only instructions that Qiskit can load are valid.

**Think.** An `if_test` on a two-bit register `cr`, with condition `(cr, 0b11)`,
and an `x` inside. Does it run on the hardware?

<details>
<summary>Answer</summary>

Yes: it is a simple `if`, the operand has 2 bits (fewer than 32) and there is
only one gate inside.

</details>

## The correction, again

The classic dynamic circuit: a superposition with a Hadamard, a measurement into
bit 0, an X if it came out 1, and a second measurement into bit 1.

### Before you run, bet

What will you see in the second measurement, the one after the correction?

<details>
<summary>Result</summary>

Always zero. When the first measurement gave 1, the X returned the qubit to 0;
when it gave 0, it was already there. This is what the hardware computes in real
time, and the reason dynamic circuits exist.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.result import marginal_counts
from qiskit_aer import AerSimulator

qc = QuantumCircuit(1, 2)
qc.h(0)
qc.measure(0, 0)
with qc.if_test((qc.clbits[0], 1)):
    qc.x(0)
qc.measure(0, 1)
counts = AerSimulator(seed_simulator=7).run(qc, shots=1000).result().get_counts()
print(counts)
print(marginal_counts(counts, [1]))
```

```text
{'00': 499, '01': 501}
{'0': 1000}
```

The first line has the two bits of each shot; the one on the right is the first
measurement, which is random. The second line, with `marginal_counts`, keeps
only bit 1: zero, a thousand times.

## Expectation values with dynamic circuits

`Estimator` does not support dynamic circuits. To get expectation values you use
`Sampler` and do the `Estimator`'s work by hand:

1. Group the observable terms into sets that commute qubit by qubit, for example
   with `PauliList.group_qubit_wise_commuting()`.
2. Run one basis-change circuit per group.
3. Compute the expectation values of each group with
   `BitArray.expectation_values()` and add them up.

## Your turn

Three exercises: build a correction that leaves the second measurement at zero,
fold two conditions into a two-bit register with a single `if`, and write the
function that decides whether a circuit respects the hardware limits.

```exercise
dynamic-correction
single-if-register
validate-if-limits
```

## To think about

- Measuring mid-circuit and broadcasting the result costs execution time. When
  is an `if` worth it compared with a deeper circuit without decisions?
- `store` does not return its value. What does that mean when you debug a
  dynamic circuit?

## Summary

- On IBM hardware only `if` (with `else`): no `for`, `while` or `switch`.
- `MidCircuitMeasure` (`measure_2`) measures mid-circuit with less overhead.
- Limits: broadcasts counted per job, at most 32 bits per operand, no nesting,
  no reset or measurement inside the `if`, no arithmetic.
- `store` lives only during execution; it does not reach the result.
- For expectation values with dynamic circuits: `Sampler`, observable grouping
  and `expectation_values`.

To go further on your own:

- Rewrite a circuit that has two nested `if`s using a single `if` and a two-bit
  register.
- Original guide:
  [execute-dynamic-circuits](https://quantum.cloud.ibm.com/docs/en/guides/execute-dynamic-circuits).
