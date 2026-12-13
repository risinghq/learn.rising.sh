# Measure qubits

To get information out of a qubit you have to measure it and store the result in
a classical bit. Here you will see the four ways to do it and what each
primitive expects.

You need to know how to build circuits: gates, `append` and `compose`.

## What a measurement returns

In Qiskit you measure in the computational basis, the one of the Pauli matrix
$Z$. The result is `0` with probability $|\langle q|0\rangle|^2$ or `1` with
probability $|\langle q|1\rangle|^2$. The eigenvalues of $Z$ are $+1$ and $-1$:
the bit `0` corresponds to $+1$ and the bit `1` to $-1$.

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

<details>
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

<details>
<summary>Answer</summary>

2. Only qubits 0 and 2 have operations, so two are measured.

</details>

## What each primitive expects

A rule you will use all course. Circuits you send to `Sampler` must include
measurements: `Sampler` returns exactly those bits. Circuits you send to
`Estimator` must not include them: `Estimator` adds by itself whatever is needed
to measure the observables you ask for.

On IBM hardware you can also measure in the middle of a circuit. You will see
that with dynamic circuits.

## Your turn

Three exercises: predict how many classical bits `measure_all` leaves, choose
which bit each qubit goes to, and prepare the same entangled pair for `Sampler`
and for `Estimator`.

```exercise
classical-bits
qubit-to-bit
bell-on-1-and-3
```

## To think about

- Why does `Sampler` need the circuit to end in measurements while `Estimator`
  does not accept them? Think about what each one returns.
- In your Ising project you want the average magnetization of the chain. Would
  you use `Sampler` or `Estimator`, and what would you pass to it?

## Summary

- You measure in the $Z$ basis: `0` with $|\langle q|0\rangle|^2$, `1` with
  $|\langle q|1\rangle|^2$.
- `measure(qubits, bits)` gives full control; `Measure()` is the same operation
  for `append`.
- `measure_all()` creates the `meas` register and a barrier; `measure_active()`
  measures only the used qubits.
- `Sampler` needs measurements; `Estimator` does not accept them.

To go further on your own:

- Measure a Bell state in the $X$ basis: add an H on each qubit before
  `measure_all()` and compare the counts with those of the $Z$ basis.
- Generate a `random_circuit(4, 3, measure=True)` from `qiskit.circuit.random`
  and count how many measurements it has.
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/measure-qubits).
