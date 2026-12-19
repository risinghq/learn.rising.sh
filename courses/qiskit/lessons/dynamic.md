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

## What a decision costs

How long is a decision, in gates? `FakeFez` holds the calibration of a real
processor, so you can read it. The time to carry the bit to the control logic
and back is not in that data: here it is an assumption, 1 µs.

```python
from math import exp
from statistics import median

from qiskit_ibm_runtime.fake_provider import FakeFez

target = FakeFez().target
cz, readout = list(target["cz"].values()), list(target["measure"].values())

gate = median(p.duration for p in cz) * 1e6
measure = median(p.duration for p in readout) * 1e6
gate_error = median(p.error for p in cz)
readout_error = median(p.error for p in readout)
t2 = median(q.t2 for q in target.qubit_properties) * 1e6
decide = 1.0

print(f"cz       {gate:.3f} us, error {gate_error:.4f}")
print(f"measure  {measure:.3f} us, error {readout_error:.4f}")
print(f"T2       {t2:.0f} us")
print(f"a decision is worth {(measure + decide) / gate:.0f} cz of waiting")
```

```text
cz       0.084 us, error 0.0039
measure  1.560 us, error 0.0076
T2       88 us
a decision is worth 30 cz of waiting
```

While one qubit is measured and the answer arrives, every other qubit waits for
about 30 gates. Each one loses $2.56 \/ 88$, about 3 % of its $T_2$.

Now count the GHZ state of the previous lesson. A shot is good if nothing went
wrong: no gate error, no wrong middle bit, no qubit that lost its phase while it
waited. In the chain of $n$ qubits there are $n - 1$ gates, and the qubits wait
about $n^2 \/ 2$ gates in total. In the flat circuit there are twice as many
gates and $n - 1$ middle readings, but each qubit waits for one decision only.

```python
def chain(n):
    return exp(-(n - 1) * gate_error - n * n / 2 * gate / t2)


def flat(n):
    errors = (n - 1) * (2 * gate_error + readout_error)
    return exp(-errors - n * (2 * gate + measure + decide) / t2)


print("  n  chain   flat")
for n in (5, 10, 20, 50, 100):
    print(f"{n:3}  {chain(n):.3f}  {flat(n):.3f}")
print("flat wins from n =", next(n for n in range(3, 999) if flat(n) > chain(n)))
```

```text
  n  chain   flat
  5  0.973  0.805
 10  0.920  0.639
 20  0.767  0.402
 50  0.250  0.100
100  0.006  0.010
flat wins from n = 89
```

The flat circuit overtakes the chain at 89 qubits, and there both give a good
shot less than 2 times in 100. With these numbers, the depth you save does not
pay for the decision. Two things move that point: a lower readout error, because
each middle bit counts, and a shorter measurement. Do this count with the data
of your processor before you replace depth with an `if`.

This is an estimate. It treats the errors as independent and ignores what the
waiting qubits do to each other.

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

<details data-kind="written" data-id="simple-if">
<summary>Answer</summary>

Yes: it is a simple `if`, the operand has 2 bits (fewer than 32) and there is
only one gate inside.

- Yes, it runs on the hardware.
- It is a simple `if`.
- The operand has 2 bits, fewer than 32, and there is one gate inside.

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

## What goes wrong

**The transpiler accepts what the hardware refuses.** This circuit breaks two
rules of the table: it measures inside an `if`, and it nests another `if`.

```python
from qiskit import generate_preset_pass_manager

nested = QuantumCircuit(1, 2)
nested.measure(0, 0)
with nested.if_test((nested.clbits[0], 1)):
    nested.x(0)
    nested.measure(0, 1)
    with nested.if_test((nested.clbits[1], 1)):
        nested.x(0)

isa = generate_preset_pass_manager(1, backend=FakeFez()).run(nested)
print(isa.data[1].operation.blocks[0].count_ops())
```

```text
OrderedDict({'x': 1, 'measure': 1, 'if_else': 1})
```

No error, and the fake backend runs it too. So a clean local test does not say
that the job will be accepted. Check the rules yourself before you send it, as
in the exercise `validate-if-limits`.

**The processor has no `measure_2`.** `MidCircuitMeasure` then fails when you
transpile, with a message that it cannot synthesize the instruction. Look for
`measure_2` in the target first, and use the normal `measure` if it is missing.

**One register for everything.** A measurement into any bit of a register makes
the next `if` on that register a new broadcast of all its bits. Keep in one
register only the bits that you decide on together.

```exercise
dynamic-correction
single-if-register
validate-if-limits
count-broadcasts
```

## To think about

- Suppose that the readout error falls to 0.001 and the rest stays the same.
  Does the flat GHZ circuit win earlier? Change the number and look.
- `store` does not return its value. What does that mean when you debug a
  dynamic circuit?

## Summary

- On IBM hardware only `if` (with `else`): no `for`, `while` or `switch`.
- `MidCircuitMeasure` (`measure_2`) measures mid-circuit with less overhead.
- A decision makes every other qubit wait for about 30 `cz`. Count that time,
  and the readout error, before you trade depth for an `if`.
- The transpiler and the fake backends do not check the limits of the hardware.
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
