# Project: the depth budget

Your spin chain runs on a chip only if its transpiled circuit stays shallow.
This lesson transpiles the chain for `FakeFez`, compares the optimization levels
and finds how many Trotter steps fit in a depth budget.

You need the previous lessons of this unit and the chain of the second unit's
project.

## Transpile the chain

The chain from the second unit: each step applies an `rzz` between neighbors and
an `rx` on each spin. Transpile three steps of six spins at every level.

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez


def chain(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


backend = FakeFez()
qc = chain(6, 1.0, 0.5, 0.1, 3)
for level in range(3):
    pm = generate_preset_pass_manager(level, backend=backend, seed_transpiler=1)
    print(level, pm.run(qc).depth())
```

```text
0 126
1 95
2 75
```

Level 1 already removes a quarter of the layers. Level 2 removes a few more: the
chain's gates already sit on a line of neighbors, so there is little left to
route.

Level 3 also resynthesizes each block of two-qubit gates from its matrix. That
step rounds floating-point numbers, and processors round them differently, so
the same seed can give 74 layers on one computer and 75 on another. This lesson
measures at level 2, whose depths repeat on every machine.

**Think.** You transpile the same circuit twice at level 3 and get different
depths. What do you fix to repeat the result?

<details>
<summary>Answer</summary>

`seed_transpiler`. The Sabre layout and routing are stochastic, and the seed
fixes their randomness. Every depth in this lesson uses `seed_transpiler=1`.

</details>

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

## How many steps fit

A real chip withstands a certain depth before noise spoils the result. Measure
the depth at level 2 for one to eight steps.

```python
pm = generate_preset_pass_manager(2, backend=backend, seed_transpiler=1)
print([pm.run(chain(6, 1.0, 0.5, 0.1, steps)).depth() for steps in range(1, 9)])
```

```text
[45, 59, 75, 91, 107, 123, 139, 155]
```

After the second step, each step adds 16 layers. With a budget of 150, seven
steps fit and the eighth goes over.

**Calculate.** With a budget of 200 and the same 16 layers per step, how many
steps fit?

<details>
<summary>Answer</summary>

10. Seven steps take 139 layers. Three more take $139 + 3 \times 16 = 187$, and
    an eleventh would reach 203.

</details>

## Depth against accuracy

The budget caps the steps, and the third unit's exact curve sets how many you
need. For a fixed total time $T$, more steps make a smaller `dt` and a smaller
Trotter error, but a deeper circuit. You choose the fewest steps whose worst
error on the curve is small enough, and check that their depth fits.

```exercise
transpile-chain
depth-per-level
max-steps
steps-for-accuracy
```

## To think about

- With a budget of 150, the 6-spin chain allows 7 steps. What do you expect to
  happen with `FakeSherbrooke`, whose basis and connectivity are different?
- Noise grows with depth, and the Trotter error shrinks with more steps. Where
  do you expect the best step count to sit on a real chip?

## Summary

- Levels 2 and 3 cut the chain's depth by 40% against level 0.
- `seed_transpiler` fixes the result of a stochastic transpiler.
- Routing inserts SWAPs, and each SWAP costs 3 `cx`.
- The transpiled depth decides how many Trotter steps fit.
- The step count must meet both an accuracy target and a depth budget.

This closes the fourth unit. The next one is about noise.
