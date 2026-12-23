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

Level 1 removes a quarter of the layers and level 2 removes 20 more. None of
that comes from routing: the chain's gates already sit on a line of neighbors,
so the gain is in merging gates.

Level 3 also resynthesizes each block of two-qubit gates from its matrix. That
step rounds floating-point numbers, and processors round them differently, so
the same seed can give 74 layers on one computer and 75 on another. This lesson
measures at level 2, whose depths repeat on every machine.

**Think.** You transpile the same circuit twice at level 3 and get different
depths. What do you fix to repeat the result?

<details data-kind="written" data-id="fix-seed">
<summary>Answer</summary>

`seed_transpiler`. The Sabre layout and routing are stochastic, and the seed
fixes their randomness. Every depth in this lesson uses `seed_transpiler=1`.

- Names `seed_transpiler`.
- Says Sabre layout and routing are stochastic.
- Says the seed fixes that randomness.

</details>

**Think.** A `cx` acts on two qubits that the layout placed far from each other
on the chip. Which stage inserts SWAPs to bring them closer: `init`, `layout`,
`routing` or `scheduling`?

<details data-kind="written" data-id="swap-stage">
<summary>Answer</summary>

Routing. It inserts SWAPs until the two qubits are neighbors. `init` only
reduces gates to one- or two-qubit gates, `layout` chooses where each qubit
starts and `scheduling` computes timings.

- Picks routing.
- Says it inserts SWAPs until the qubits are neighbors.
- Says what `init`, `layout` and `scheduling` do instead.

</details>

**Calculate.** Routing inserts 5 SWAPs and the chip's basis only has `cx` as a
two-qubit gate. How many `cx` gates do they add?

<details>
<summary>Answer</summary>

They add 15: each SWAP is translated to 3 `cx`, and $5 times 3 = 15$.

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

Ten steps fit. Seven take 139 layers. Three more take $139 + 3 times 16 = 187$,
and an eleventh would reach 203.

</details>

## Depth against accuracy

The budget caps the steps, and the third unit's exact curve sets how many you
need. For a fixed total time $T$, more steps make a smaller `dt` and a smaller
Trotter error, but a deeper circuit. You choose the fewest steps whose worst
error on the curve is small enough, and check that their depth fits.

## What goes wrong

### Counting the wrong layers

`depth()` counts every layer, including the `rz` and `sx` between the CZ. On IBM
chips `rz` is a frame change that takes no time, and the CZ carry most of the
error. A filter counts only the two-qubit layers:

```python
two = lambda inst: inst.operation.num_qubits == 2
for steps in (1, 3, 8):
    out = pm.run(chain(6, 1.0, 0.5, 0.1, steps))
    print(steps, out.depth(), out.depth(two), out.count_ops()["cz"])
```

```text
1 45 10 10
3 75 18 30
8 155 38 80
```

Each step adds 10 CZ but only 4 CZ layers, because the bonds of one step start
while the previous step finishes. The 155 layers of eight steps hold only 38
layers of CZ. A budget in total layers mostly counts single-qubit gates, which
are short and accurate; a budget in CZ layers tracks the error.

### Forcing a layout

The transpiler placed the chain on a line of neighbors. Choosing the qubits by
hand can undo that:

```python
qc = chain(6, 1.0, 0.5, 0.1, 3)
layouts = {
    "line": [0, 1, 2, 3, 4, 5],
    "every other": [0, 2, 4, 6, 8, 10],
    "far apart": [0, 20, 40, 60, 80, 100],
}
for name, layout in layouts.items():
    forced = generate_preset_pass_manager(
        2, backend=backend, seed_transpiler=1, initial_layout=layout
    )
    out = forced.run(qc)
    print(name, out.depth(), out.count_ops()["cz"])
```

```text
line 76 30
every other 112 63
far apart 148 150
```

Qubits 0 and 2 are not neighbors, so every bond of the second layout needs a
SWAP first: 11 SWAPs add 33 CZ and double the CZ count. Spread far apart, the
chain spends 120 of its 150 CZ on moving qubits. A layout you pass is a
constraint the transpiler must route around.

### Transpiling one step and repeating it

Transpiling one step and composing it three times looks cheaper than transpiling
three steps:

```python
one = pm.run(chain(6, 1.0, 0.5, 0.1, 1))
print(one.compose(one).compose(one).depth(), pm.run(qc).depth())
```

```text
87 75
```

The CZ are the same, but the optimizer never sees two steps side by side. It
cannot merge the `rx` of one step with the gates of the next, so 12 layers stay.
Transpile the whole circuit you run.

```exercise
transpile-chain
depth-per-level
max-steps
steps-for-accuracy
routing-swaps
```

## To think about

- With a budget of 150, the 6-spin chain allows 7 steps. What do you expect to
  happen with `FakeSherbrooke`, whose basis and connectivity are different?
- Noise grows with depth, and the Trotter error shrinks with more steps. Where
  do you expect the best step count to sit on a real chip?
- Your chip's best qubits are scattered and not neighbors. When is placing the
  chain on them worth the SWAPs it costs?

## Summary

- Levels 2 and 3 cut the chain's depth by 40% against level 0.
- `seed_transpiler` fixes the result of a stochastic transpiler.
- Routing inserts SWAPs, and each SWAP costs 3 `cx`.
- The transpiled depth decides how many Trotter steps fit.
- The step count must meet both an accuracy target and a depth budget.
- Count CZ layers with `depth(filter)`: 38 of the 155 layers at 8 steps.
- A forced layout of non-neighbors cost the 3-step chain 11 SWAPs and 33 CZ.
- Transpile the whole circuit: three composed steps took 87 layers, the whole
  circuit 75.

This closes the fourth unit. The next one is about noise.
