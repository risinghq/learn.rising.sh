# Your first circuit: a Bell state

You will build two entangled qubits on your computer, with no account and no
access key.

You need to know how to write Python and to have installed `rising` with its
`web` extra, which brings Qiskit.

## Build the circuit

A `QuantumCircuit(2)` has two qubits, and both start in $| 0 chevron.r$. You
apply a Hadamard gate to qubit 0, then a CNOT with qubit 0 as control and qubit
1 as target, and then you measure both.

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

1. All four, about 256 times each.
2. `00` and `11`, about 512 times each.
3. `01` and `10`, about 512 times each.
4. Only `11`, 1024 times.

<details data-answer="2">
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

## How far from 512 is fine

`00` came out 517 times, 5 more than half. That gap is not a lean in the
circuit. Each shot is a fair coin for `00` against `11`, so the count of `00` in
$N$ shots has a standard deviation of $sqrt(N p (1 - p))$. With $N = 1024$ and
$p = 1/2$ that is 16 counts, and 5 is a third of it.

The same circuit with seed 7 at three shot counts:

| Shots  | `00` | `11` | One standard deviation of the fraction |
| ------ | ---- | ---- | -------------------------------------- |
| 100    | 50   | 50   | 5.0%                                   |
| 1024   | 517  | 507  | 1.6%                                   |
| 10 000 | 4983 | 5017 | 0.5%                                   |

The error in the fraction falls as $1 / sqrt(N)$. To pin it to ±0.1% you need
$N = 0.25 / 0.001^2 = 250 thin 000$ shots: ten times sharper costs a hundred
times the shots. On real hardware you pay for shots, so pick $N$ from the error
you can accept, not from habit.

## Why only `00` and `11`

The state starts as $| 00 chevron.r$. The Hadamard puts qubit 0 in
superposition, and the CNOT flips qubit 1 only in the term where qubit 0 is 1:

$$
| 00 chevron.r thick limits(->)^(H_0) thick inline(1/(sqrt(2))) ( | 00 chevron.r + | 01 chevron.r ) thick limits(->)^(C X) thick inline(1/(sqrt(2))) ( | 00 chevron.r + | 11 chevron.r )
$$

Qiskit writes qubit 0 on the right: $| q_1 q_0 chevron.r$.

The result is the Bell state. Each qubit on its own is a perfect coin, half 0
and half 1. Together they always agree.

**Work it out.** If you measure only qubit 0, with what probability do you get
1?

<details data-kind="number" data-answer="0.5">
<summary>Answer</summary>

1/2. Qubit 0 is 1 only in $| 11 chevron.r$, with probability $| 1 /
sqrt(2) |^2 = 1 / 2$.

</details>

## Rigged coins give the same counts

Two coins rigged to land the same way would also give only `00` and `11`. You
can build them: a third qubit picks 0 or 1 at random, and two CNOTs copy it into
qubits 0 and 1. Measure qubits 0 and 1 only, and you get
`{'11': 507, '00': 517}`, the same counts as the Bell pair. No number of shots
tells the two apart in this basis.

Measure in the X basis instead: apply `h` to both qubits just before the
measurement.

```python
bell_x = QuantumCircuit(2)
bell_x.h(0)
bell_x.cx(0, 1)
bell_x.h([0, 1])
bell_x.measure_all()
print(sampler.run([bell_x], shots=1024).result()[0].data.meas.get_counts())
```

```text
{'11': 507, '00': 517}
```

The Bell pair still agrees. The rigged coins give
`{'10': 250, '11': 257, '00': 265, '01': 252}`: each coin was 0 or 1 before the
`h`, and the `h` turns each of them into a fair coin on its own. An entangled
pair agrees in both bases. Two qubits that each have a state of their own never
do that, even when their states were picked together.

```figure
shots
```

## Three qubits

Add a second CNOT, from qubit 1 to qubit 2.

**Think.** Which strings will appear now?

<details data-kind="written" data-id="ghz-strings">
<summary>Answer</summary>

Only `000` and `111`. The second CNOT copies the value of qubit 1 into qubit 2,
so all three agree. This is a GHZ state.

- Lists `000` and `111` only.
- Says the second CNOT copies qubit 1 into qubit 2, so all three agree.
- Names the state as GHZ.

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

Now measure it in the X basis, as you did with the coins: an `h` on each of the
three qubits before `measure_all`. Which strings appear?

1. Only `000` and `111`, as before.
2. All eight, about equally often.
3. The four with an even number of 1s.
4. Only `000`.

<details data-answer="3">
<summary>Result</summary>

The third: `000`, `011`, `101` and `110`, a quarter of the shots each. The `h`
gates turn `000` into the sum of all eight strings, and `111` into the same sum
with a minus sign on every string with an odd number of 1s. Added together,
those cancel. Three rigged coins that agree would give all eight.

</details>

## See the histogram

`plot_histogram` draws the counts. In a notebook the figure shows up on its own.
In a program you also need `plt.show()`:

```python
import matplotlib.pyplot as plt
from qiskit.visualization import plot_histogram

plot_histogram(result[0].data.meas.get_counts())
plt.show()
```

## What goes wrong

- **No measurement.** Drop `measure_all` and the Sampler warns "One of your
  circuits has no output classical registers and so the result will be empty",
  and `result[0].data` holds no register at all.
- **A circuit without a list.** `sampler.run(qc)` raises
  `ValueError: An invalid Sampler pub-like was given`. Write
  `sampler.run([qc])`.
- **The wrong register name.** `measure_all` names its register `meas`.
  `result[0].data.c` raises
  `AttributeError: 'DataBin' object has no attribute 'c'`. A circuit built with
  `QuantumCircuit(2, 2)` names it `c` instead.
- **Noise read as a signal.** 517 against 507 is well inside one standard
  deviation. Before you call a gap real, check it is more than two of them.

```exercise
bell-distinct
ghz
bell-broken
coins-or-bell
```

## Summary

- `QuantumCircuit`, `h`, `cx` and `measure_all` build a Bell state.
- `StatevectorSampler` runs it on your computer, with no account.
- You read the counts with `result[0].data.meas.get_counts()`.
- Only `00` and `11` come out: each qubit is random, but the two agree.
- A count is known to about $sqrt(N p (1 - p))$; ten times sharper costs a
  hundred times the shots.
- Rigged coins match the Bell pair in the Z basis. An `h` before measuring tells
  them apart.

To go further on your own:

- Repeat the GHZ with 10 qubits and a loop. Does the run time change?
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/quick-start).
