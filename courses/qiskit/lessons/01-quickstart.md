# Your first circuit: a Bell state

You will build two entangled qubits on your computer, with no account and no
access key.

You need to know how to write Python and to have installed `rising` with its
`web` extra, which brings Qiskit.

## Build the circuit

A `QuantumCircuit(2)` has two qubits, and both start in $|0\rangle$. You apply a
Hadamard gate to qubit 0, then a CNOT with qubit 0 as control and qubit 1 as
target, and then you measure both.

```python
from qiskit import QuantumCircuit

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
print(qc.draw())
```

```text
        ┌───┐      ░ ┌─┐
   q_0: ┤ H ├──■───░─┤M├───
        └───┘┌─┴─┐ ░ └╥┘┌─┐
   q_1: ─────┤ X ├─░──╫─┤M├
             └───┘ ░  ║ └╥┘
meas: 2/══════════════╩══╩═
                      0  1
```

`measure_all` adds a barrier and a register of classical bits called `meas`,
where the results land.

### Before you run it, make a bet

You will measure both qubits 1024 times. Which bit strings will appear, and how
many times each?

<details>
<summary>Result</summary>

Only `00` and `11`, about 512 times each. `01` and `10` never appear.

</details>

## Run it with a Sampler

To run the circuit you use a primitive. `StatevectorSampler` computes the exact
state and then draws samples, as a noiseless quantum computer would. `run` takes
a list of circuits, here just one.

```python
from qiskit.primitives import StatevectorSampler

sampler = StatevectorSampler(seed=7)
result = sampler.run([qc], shots=1024).result()
print(result[0].data.meas.get_counts())
```

```text
{'11': 507, '00': 517}
```

Read the last line from left to right: the first circuit in the list (`[0]`),
its data (`.data`), the `.meas` register, and the counts for each string.

With `seed=7` the output repeats. Drop the seed and the numbers change on every
run, because they are random samples.

## Why only `00` and `11`

The state starts as $|00\rangle$. The Hadamard puts qubit 0 in superposition,
and the CNOT flips qubit 1 only in the term where qubit 0 is 1:

$$ |00\rangle
\;\xrightarrow{H_0}\; \tfrac{1}{\sqrt2}\big(|00\rangle + |01\rangle\big)
\;\xrightarrow{CX}\; \tfrac{1}{\sqrt2}\big(|00\rangle + |11\rangle\big)$$

Qiskit writes qubit 0 on the right: $|q_1 q_0\rangle$.

The result is the Bell state. Each qubit on its own is a perfect coin, half 0
and half 1. Together they always agree.

**Work it out.** If you measure only qubit 0, with what probability do you get
1?

<details>
<summary>Answer</summary>

1/2. Qubit 0 is 1 only in $|11\rangle$, with probability $|1/\sqrt2|^2 = 1/2$.

</details>

Two rigged coins that always land the same way would give the same counts. The
difference with entanglement shows up when you measure in other bases. You will
see that with the other primitive, `Estimator`.

## Three qubits

Add a second CNOT, from qubit 1 to qubit 2.

**Think.** Which strings will appear now?

<details>
<summary>Answer</summary>

Only `000` and `111`. The second CNOT copies the value of qubit 1 into qubit 2,
so all three agree. This is a GHZ state.

</details>

```python
ghz = QuantumCircuit(3)
ghz.h(0)
ghz.cx(0, 1)
ghz.cx(1, 2)
ghz.measure_all()
print(sampler.run([ghz], shots=1024).result()[0].data.meas.get_counts())
```

```text
{'111': 507, '000': 517}
```

## See the histogram

`plot_histogram` draws the counts. In a notebook the figure shows up on its own.
In a program you also need `plt.show()`:

```python
import matplotlib.pyplot as plt
from qiskit.visualization import plot_histogram

plot_histogram(result[0].data.meas.get_counts())
plt.show()
```

## Your turn

Three exercises on the Bell state: make the qubits always come out different,
write a GHZ of any size, and fix a broken Bell circuit.

```exercise
bell-distinct
ghz
bell-broken
```

## Your project: a spin chain

Through the course you build a single project: simulate a spin chain, the Ising
model with a transverse field, and finally run it on a real quantum computer.

$$H = J\sum_i Z_i Z_{i+1} + h\sum_i X_i$$

The $ZZ$ term aligns neighboring spins and the $X$ term makes them rotate. The
question is how the magnetization evolves when you switch the field on
suddenly.

The first milestone is one time step for two spins. Exponentiating $H$ in one go
is exact. The Trotter step applies each term separately, with an `rzz` gate
between neighbors and an `rx` on each qubit. These exercises write the
Hamiltonian, build the step, and measure how far it is from the exact result.

```exercise
milestone1-hamiltonian
milestone1-step
milestone1-fidelity
```

## To think about

- Why does `01` never come out of the Bell state? Explain it without formulas.
- Two rigged coins also give only `00` and `11`. What would you have to measure
  to tell them apart from an entangled state?

## Summary

- `QuantumCircuit`, `h`, `cx` and `measure_all` build a Bell state.
- `StatevectorSampler` runs it on your computer, with no account.
- You read the counts with `result[0].data.meas.get_counts()`.
- Only `00` and `11` come out: each qubit is random, but the two agree.

To go further on your own:

- Repeat the GHZ with 10 qubits and a loop. Does the run time change?
- The [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/quick-start).
$$
