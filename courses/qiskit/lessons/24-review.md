# Review: the depth budget

A short review of the unit and a question from the Ising project: how many
Trotter steps fit in a depth budget.

You need the previous lessons of this unit.

## The stages

**Think.** A `cx` acts on two qubits that the layout placed far from each other
on the chip. Which stage inserts SWAPs to bring them closer: `init`, `layout`,
`routing` or `scheduling`?

<details>
<summary>Answer</summary>

Routing. It inserts SWAPs until the two qubits are neighbors. `init` only
reduces gates to one- or two-qubit gates, `layout` chooses where each qubit
starts and `scheduling` computes timings.

</details>

**Calculate.** Routing inserts 5 SWAPs and the chip's basis only has `cx` as a
two-qubit gate. How many `cx` gates do they add?

<details>
<summary>Answer</summary>

15. Each SWAP is translated to 3 `cx`, so $5 \times 3 = 15$.

</details>

**Think.** You transpile the same circuit twice at level 3 and get different
depths. What do you fix to repeat the result?

<details>
<summary>Answer</summary>

`seed_transpiler`. The Sabre layout and routing are stochastic, and the seed
fixes their randomness.

</details>

## How many steps fit

Each Trotter step adds depth to the transpiled circuit, and a real chip only
withstands a certain depth before noise spoils everything. The project's spin
chain: each step applies an `rzz` between neighbors and an `rx` on each spin.

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez


def step(n, J=1.0, h=0.5, dt=0.1):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc


def trotter(n, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        qc.compose(step(n), inplace=True)
    return qc


pm = generate_preset_pass_manager(3, backend=FakeFez(), seed_transpiler=1)
for steps in range(1, 11):
    print(steps, pm.run(trotter(6, steps)).depth())
```

The first step is around 45 layers and each step adds about 16 transpiled layers
for a chain of 6 spins. With a budget of 150, about 7 steps fit. The eighth
already goes over. The exact numbers can vary by one layer up or down depending
on the machine, because the transpiler is heuristic.

## Your turn

One exercise. Write the function that says how many steps fit within a budget.

```exercise
max-steps
```

## To think about

- With a budget of 150, the 6-spin chain allows 7 steps. What do you expect to
  happen if you change `FakeFez` to `FakeSherbrooke`, whose basis and
  connectivity are different?
- If each step costs you accuracy, do you prefer more Trotter steps with a large
  step size or fewer with a small one? What decides it?

## Summary

- Routing inserts SWAPs to bring non-neighbor qubits closer.
- Each SWAP is translated to 3 `cx`.
- `seed_transpiler` fixes the result of a stochastic transpiler.
- The transpiled depth decides how many Trotter steps fit.

This closes the fourth unit. The next one is about noise.

To go further on your own:

- Repeat the step count with `FakeSherbrooke` and compare with `FakeFez`. How
  many fit in a budget of 150?
