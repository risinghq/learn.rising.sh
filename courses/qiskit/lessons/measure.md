# Measure qubits

To get information out of a qubit you have to measure it and store the result in
a classical bit. Here you will see the four ways to do it and what each
primitive expects.

You need to know how to build circuits: gates, `append` and `compose`.

## What a measurement returns

In Qiskit you measure in the computational basis, the one of the Pauli matrix
$Z$. The result is `0` with probability $| chevron.l q | 0 chevron.r |^2$ or `1`
with probability $| chevron.l q | 1 chevron.r |^2$. The eigenvalues of $Z$ are
$+ 1$ and $- 1$: the bit `0` corresponds to $+ 1$ and the bit `1` to $- 1$.

After `ry(θ)` on $| 0 chevron.r$ the probability of `1` is $sin^2 (theta / 2)$.
Turn θ in the figure and watch the bars follow it. Then switch the readout.

```figure
readout
```

## The readout also errs

On a device, the bit you get back is not always the bit the qubit held. The
calibration of `FakeFez`, a snapshot of a 156-qubit IBM device, gives each qubit
two rates:

| Qubit            | Reads 0 as 1 | Reads 1 as 0 |
| ---------------- | -----------: | -----------: |
| Median           |        0.39% |        1.15% |
| Worst tenth from |        2.15% |        3.37% |

Reading a 1 as 0 is about three times as likely. The excited state decays toward
$| 0 chevron.r$ during the 1.56 µs the readout takes, and never the other way
round.

At θ = 0 the state is exactly $| 0 chevron.r$, yet about 16 of 4000 shots read
`1`. Those are not the state; they are the readout. At θ = 90° the shift is $0.5
times (0.0039 - 0.0115) = -0.0038$, inside the shot noise of ±0.016 at 4000
shots. It stays hidden until about 69,000 shots, and from there on more shots
only measure the bias more precisely.

The cost grows with the width of the string. On the median qubit a bit reads
correctly 99.24% of the time on average, so a 20-bit string is fully right 86%
of the time and a 100-bit string 47%. With the worst tenth it is 6%. The fix is
to calibrate: prepare $| 0 chevron.r$ and $| 1 chevron.r$, count the flips, and
invert them. The exercise `undo-readout` does it for one qubit.

## Measure with `measure`

The `measure` method takes the qubits and the bits where each result is stored.
With `range` for both, each qubit goes to its own bit:

```python
from qiskit import QuantumCircuit
from qiskit.circuit import Measure

qc = QuantumCircuit(5, 5)
qc.x([0, 1, 4])
qc.measure(range(5), range(5))
print(qc.draw())
```

```text
     ┌───┐      ┌─┐
q_0: ┤ X ├──────┤M├──────
     ├───┤      └╥┘┌─┐
q_1: ┤ X ├───────╫─┤M├───
     └───┘┌─┐    ║ └╥┘
q_2: ─────┤M├────╫──╫────
          └╥┘┌─┐ ║  ║
q_3: ──────╫─┤M├─╫──╫────
     ┌───┐ ║ └╥┘ ║  ║ ┌─┐
q_4: ┤ X ├─╫──╫──╫──╫─┤M├
     └───┘ ║  ║  ║  ║ └╥┘
c: 5/══════╩══╩══╩══╩══╩═
           2  3  0  1  4
```

Below each measurement is the bit where the result lands. You choose the
mapping: here only qubit 1 is measured, and its result goes to bit 0:

```python
qc2 = QuantumCircuit(3, 1)
qc2.x([0, 2])
qc2.measure(1, 0)
print(qc2.draw())
```

```text
     ┌───┐
q_0: ┤ X ├───
     └───┘┌─┐
q_1: ─────┤M├
     ┌───┐└╥┘
q_2: ┤ X ├─╫─
     └───┘ ║
c: 1/══════╩═
           0
```

There is also the `Measure` class, the same operation as an instruction, to add
with `append` by giving qubits and bits:

```python
qc3 = QuantumCircuit(3, 1)
qc3.append(Measure(), [0], [0])
```

### Before you run, make a bet

The first circuit puts an X on qubits 0, 1 and 4 and measures all five. Which
string does `get_counts()` always return?

1. `'11001'`
2. `'10011'`
3. `'00111'`

<details data-answer="2">
<summary>Result</summary>

`'10011'`. Qiskit writes bit 0 on the right of the string, so bits 0, 1 and 4
set to 1 read `10011`. The next lesson explains this order calmly.

</details>

```python
from qiskit.primitives import StatevectorSampler

sampler = StatevectorSampler(seed=7)
print(sampler.run([qc], shots=256).result()[0].data.c.get_counts())
```

```text
{'10011': 256}
```

## `measure_all` and `measure_active`

`measure_all` needs no arguments and suits circuits without classical bits: it
creates a new register called `meas`, with one bit per qubit, adds a barrier and
stores qubit $i$ in bit $i$.

Careful: if the circuit already had bits, `measure_all` adds `meas` separately,
and the old register stays at zero, unused:

```python
qc = QuantumCircuit(3, 1)
qc.x([0, 2])
qc.measure_all()
print(qc.num_clbits)
print(qc.draw())
```

```text
4
        ┌───┐ ░ ┌─┐
   q_0: ┤ X ├─░─┤M├──────
        └───┘ ░ └╥┘┌─┐
   q_1: ──────░──╫─┤M├───
        ┌───┐ ░  ║ └╥┘┌─┐
   q_2: ┤ X ├─░──╫──╫─┤M├
        └───┘ ░  ║  ║ └╥┘
   c: 1/═════════╬══╬══╬═
                 ║  ║  ║
meas: 3/═════════╩══╩══╩═
                 0  1  2
```

Four classical bits in total: one from `c`, empty, and three from `meas`, where
the results land.

`measure_active` does the same, but only with the qubits that have some
operation, the ones that are not idle. Here qubit 1 is untouched:

```python
qa = QuantumCircuit(3, 1)
qa.x([0, 2])
qa.measure_active()
print(qa.num_clbits)
print(qa.draw())
```

```text
3
        ┌───┐ ░ ┌─┐
   q_0: ┤ X ├─░─┤M├───
        └───┘ ░ └╥┘
   q_1: ──────░──╫────
        ┌───┐ ░  ║ ┌─┐
   q_2: ┤ X ├─░──╫─┤M├
        └───┘ ░  ║ └╥┘
   c: 1/═════════╬══╬═
                 ║  ║
meas: 2/═════════╩══╩═
                 0  1
```

The new register has 2 bits, not 3.

**Work it out.** `QuantumCircuit(4)` with `h(0)`, `cx(0, 2)` and
`measure_active()`. How many bits does the new register have?

<details data-kind="number" data-answer="2">
<summary>Answer</summary>

It has 2 bits. Only qubits 0 and 2 have operations, so two are measured.

</details>

## What each primitive expects

A rule you will use all course. Circuits you send to `Sampler` must include
measurements: `Sampler` returns exactly those bits. Circuits you send to
`Estimator` must not include them: `Estimator` adds by itself whatever is needed
to measure the observables you ask for.

**Think.** The project of this course simulates a chain of spins, one qubit
each. You want the mean of $Z$ over the qubits. Which primitive do you use, and
what do you pass to it?

<details data-kind="written" data-id="mean-z-primitive">
<summary>Answer</summary>

`Estimator`, with the circuit without measurements and one observable: the sum
of $Z$ on each qubit, divided by the number of qubits. `Sampler` also works,
since $Z$ is what a measurement reads: you measure every qubit and average the
bits yourself, counting 0 as $+ 1$ and 1 as $- 1$.

- Picks `Estimator`, or `Sampler` with the average done by hand.
- Says the circuit for `Estimator` has no measurements.
- Gives the observable as the sum of $Z$ over the qubits, divided by their
  number.

</details>

On IBM hardware you can also measure in the middle of a circuit. You will see
that with dynamic circuits.

## What goes wrong

- **More qubits than bits.** `QuantumCircuit(3, 2).measure(range(3), range(2))`
  raises `CircuitError: 'register size error'`. The two lists must have the same
  length.
- **Reading the wrong register.** After `measure_all` on a circuit that already
  had a register `c`, `data.c` returns only zeros and the results are in
  `data.meas`. Nothing fails; the counts are just wrong.
- **Two qubits into one bit.** `measure(0, 0)` and then `measure(1, 0)` keep
  only the second result. The first is overwritten with no warning.
- **`measure_all` twice.** The second call adds another register, `meas0`, and
  measures every qubit again.
- **A measurement sent to `Estimator`.** It raises
  `QiskitError: 'Cannot apply instruction with classical bits: measure'`. Remove
  the measurements or use `remove_final_measurements()`.
- **Readout error read as physics.** A few `1`s on a qubit that should be in $|
  0 chevron.r$ are often the readout. Compare them with the flip rates before
  you look for a cause in the circuit.

```exercise
classical-bits
qubit-to-bit
bell-on-1-and-3
undo-readout
```

## Summary

- You measure in the $Z$ basis: `0` with $| chevron.l q | 0 chevron.r |^2$, `1`
  with $| chevron.l q | 1 chevron.r |^2$.
- `measure(qubits, bits)` gives full control; `Measure()` is the same operation
  for `append`.
- `measure_all()` creates the `meas` register and a barrier; `measure_active()`
  measures only the used qubits.
- `Sampler` needs measurements; `Estimator` does not accept them.
- A median `FakeFez` qubit reads 0 as 1 0.39% of the time and 1 as 0 1.15%. More
  shots do not remove that bias; calibrating and inverting the flips does.

To go further on your own:

- Measure a Bell state in the $X$ basis: add an H on each qubit before
  `measure_all()` and compare the counts with those of the $Z$ basis.
- Generate a `random_circuit(4, 3, measure=True)` from `qiskit.circuit.random`
  and count how many measurements it has.
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/measure-qubits).
