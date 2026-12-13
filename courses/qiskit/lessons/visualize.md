# Visualizing circuits, states and results

To see a circuit you can print it or draw it; to see a state or some results
there are plots and matplotlib functions. Here you walk through them and use
them to look at your spin chain.

You need the lessons of this unit: Sampler, Estimator and `SparsePauliOp`.

## Drawing a circuit

`print` and `draw` produce a text drawing by default. The difference: `print`
prints and returns `None`; `draw` returns the drawing without printing anything.
In a notebook they look the same because Jupyter shows the value of the last
line.

```python
from qiskit import QuantumCircuit

circuit = QuantumCircuit(3, 3)
circuit.x(1)
circuit.h(range(3))
circuit.cx(0, 1)
circuit.measure(range(3), range(3))
print(circuit)
```

```text
     ┌───┐          ┌─┐
q_0: ┤ H ├───────■──┤M├───
     ├───┤┌───┐┌─┴─┐└╥┘┌─┐
q_1: ┤ X ├┤ H ├┤ X ├─╫─┤M├
     ├───┤└┬─┬┘└───┘ ║ └╥┘
q_2: ┤ H ├─┤M├───────╫──╫─
     └───┘ └╥┘       ║  ║
c: 3/═══════╩════════╩══╩═
            2        0  1
```

There are two other drawers: matplotlib, with `output="mpl"`, and LaTeX, which
needs the qcircuit package. With `filename` you save the drawing to a file,
useful for large circuits, and `circuit_drawer` does the same taking the circuit
as an argument.

`draw` has many options; these are the common ones:

| Option          | Effect                                          |
| --------------- | ----------------------------------------------- |
| `output`        | `"text"` by default; also `"mpl"` and `"latex"` |
| `filename`      | saves the drawing to a file                     |
| `reverse_bits`  | reverses the order of the qubits                |
| `plot_barriers` | with `False` it does not draw the barriers      |
| `fold`          | maximum width before the drawing wraps          |
| `style`         | colors and appearance, matplotlib only          |
| `scale`         | size, in matplotlib and LaTeX                   |

Two show up right away on a circuit with a barrier: `reverse_bits` reverses the
order of the qubits and `plot_barriers=False` hides the barriers:

```python
with_barrier = QuantumCircuit(3, 3)
with_barrier.x(1)
with_barrier.h(range(3))
with_barrier.cx(0, 1)
with_barrier.barrier()
with_barrier.measure(range(3), range(3))
print(with_barrier.draw("text", reverse_bits=True, plot_barriers=False))
```

```text
     ┌───┐                 ┌─┐
q_2: ┤ H ├─────────────────┤M├
     ├───┤┌───┐┌───┐    ┌─┐└╥┘
q_1: ┤ X ├┤ H ├┤ X ├────┤M├─╫─
     ├───┤└───┘└─┬─┘ ┌─┐└╥┘ ║
q_0: ┤ H ├───────■───┤M├─╫──╫─
     └───┘           └╥┘ ║  ║
c: 3/═════════════════╩══╩══╩═
                      0  1  2
```

Qubit 0 ended up at the bottom and the barrier disappeared. In text, `fold`
counts characters per line; in matplotlib, circuit layers.

## Seeing the state

To learn or to debug it helps to see the state of the computer, although this is
only possible for small systems. A state can be a state vector or a density
matrix, which is more general and also describes mixtures.

Take a two-qubit state: a Hadamard and a controlled RX of $\pi/2$:

```python
from math import pi

from qiskit.quantum_info import Statevector

qc = QuantumCircuit(2)
qc.h(0)
qc.crx(pi / 2, 0, 1)
psi = Statevector(qc)
print(psi.probabilities().round(4))
```

```text
[0.5  0.25 0.   0.25]
```

The index is the binary string: the probability of `00` is 0.5. The simplest way
to see a state is `psi.draw("latex")`, which draws it in ket notation.

Qiskit has five state plots:

- `plot_state_city`: the real and imaginary part of each element of the density
  matrix, as three-dimensional bars.
- `plot_state_hinton`: the same, but the size of a square shows the magnitude;
  white if it is positive and black if it is negative.
- `plot_state_paulivec`: the expectation values of each Pauli string. Every
  density matrix is a sum of Paulis with those weights.
- `plot_state_qsphere`: the q-sphere, which places each basis state on a sphere
  and shows its amplitude and phase.
- `plot_bloch_multivector`: one Bloch sphere per qubit, which cannot show
  correlations.

The Pauli plot has a numeric version. `SparsePauliOp.from_operator` applied to
the state gives its density matrix as a sum of Paulis, and each coefficient is
the expectation value of that string divided by 4:

```python
from qiskit.quantum_info import SparsePauliOp

print(SparsePauliOp.from_operator(psi))
```

```text
SparsePauliOp(['II', 'IX', 'XY', 'YI', 'YX', 'YZ', 'ZI', 'ZX', 'ZZ'],
              coeffs=[ 0.25     +0.j,  0.1767767+0.j, -0.1767767+0.j, -0.125    +0.j,
 -0.1767767+0.j,  0.125    +0.j,  0.125    +0.j,  0.1767767+0.j,
  0.125    +0.j])
```

The coefficient of `ZZ` is one eighth, so its expectation value is one half.

### Before you draw it, place a bet

We draw the Bell state, the most entangled two-qubit state, with
`plot_bloch_multivector`, which shows one sphere per qubit. What do you expect
to see?

<details>
<summary>Result</summary>

Two spheres with vectors of length zero. Each qubit, looked at on its own, is
completely undetermined: its expectation values of X, Y and Z are zero. All the
information is in the correlation between the two, and the Bloch sphere cannot
show it. For that you use the city plot, paulivec or the q-sphere.

</details>

```python
from matplotlib import pyplot as plt
from qiskit.visualization import plot_bloch_multivector

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
plot_bloch_multivector(Statevector(bell))
plt.show()
```

Because all these functions return a matplotlib figure, outside Jupyter you need
`plt.show()` to see it or `savefig` to save it.

## Plotting results

For Sampler results there is `plot_histogram`. Its options: `legend` to name
several runs on the same plot, `sort` to order ascending or descending,
`number_to_keep` to keep the most frequent and lump the rest together, `color`,
`bar_labels` to show the numbers or not and `figsize` for the size. You used it
in the first lesson.

For Estimator there is no function of its own: you use a matplotlib bar chart.
Here seven observables are estimated on one state:

```python
import numpy as np
from matplotlib import pyplot as plt
from qiskit.primitives import StatevectorEstimator

state = QuantumCircuit(2)
state.h(0)
state.crx(1.5, 0, 1)
labels = ["ZZ", "XX", "YZ", "ZY", "XY", "XZ", "ZX"]
obs = np.fromiter([SparsePauliOp(l) for l in labels], dtype=object).reshape(7, 1)
res = StatevectorEstimator().run([(state, obs)]).result()[0]
fig, ax = plt.subplots()
ax.bar(labels, res.data.evs.flatten(), yerr=res.data.stds.flatten())
plt.show()
print(res.data.evs.flatten().round(2))
```

```text
[ 0.46  0.    0.5   0.   -0.68  0.    0.73]
```

The array of observables has shape $(7, 1)$ to request them in a single call.
The bars are the expectation values, and with `yerr` you add the error bars, the
standard error that Estimator returns in `stds`.

## The timeline

`timeline.draw` shows when each operation of a transpiled circuit happens. It
helps to find idle qubits, which accumulate errors. It needs the `target` of the
backend, which knows how long each gate lasts; here we use a generic five-qubit
backend and the `IQXDebugging` style sheet:

```python
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit.visualization.timeline import IQXDebugging, draw

qc2 = QuantumCircuit(2)
qc2.h(0)
qc2.cx(0, 1)
backend = GenericBackendV2(5)
pm = generate_preset_pass_manager(backend=backend, optimization_level=1, scheduling_method="alap")
isa_circuit = pm.run(qc2)
draw(isa_circuit, style=IQXDebugging(), target=backend.target)
plt.show()
```

For dynamic circuits on IBM hardware this drawing is not exact; for those there
is another tool, which you will see in the timing lesson.

## Your project: milestone 2

Back to the spin chain. In milestone 1 you simulated two spins and one time
step. Now you have everything to generalize it: the Hamiltonian of $n$ spins as
a `SparsePauliOp`, a multi-step Trotter circuit and the magnetization as an
observable.

The Hamiltonian is the Ising model, with coefficients $J$ on the interaction and
$h$ on the field:

$$H = J \sum_{i=0}^{n-2} Z_i Z_{i+1} + h \sum_{i=0}^{n-1} X_i$$

The triples for `from_sparse_list` come from the formula: one
`("ZZ", [i, i + 1], J)` for each pair of neighbors and one `("X", [i], h)` for
each spin.

The Trotter step applies each term separately: an `rzz` between neighbors and an
`rx` on each qubit. Watch the angle: Qiskit rotates by half the angle you pass,
so each gate takes double $J \cdot dt$ or $h \cdot dt$:

```python
def step(n, J, h, dt):
    qc = QuantumCircuit(n)
    for i in range(n - 1):
        qc.rzz(2 * J * dt, i, i + 1)
    for i in range(n):
        qc.rx(2 * h * dt, i)
    return qc
```

And the expectation value of an observable on the state is requested with
`expectation_value`, which returns a complex number whose real part is the
value:

```python
state = Statevector(step(2, 1.0, 0.5, 0.2))
print(state.expectation_value(SparsePauliOp("ZZ")).real)
```

```text
0.9605304970014428
```

The project curve collects those expectation values: the magnetization $M_Z =
\frac1n \sum_i \langle Z_i \rangle$ after 0, 1, ..., $K$ steps from
$|0\dots0\rangle$. The Trotter step is not the exact evolution: it is an
approximation that improves when $dt$ is small. Move the slider to see how the
Trotter curve separates from the exact one as $dt$ grows:

```figure
visualize
```

## Your turn

Six exercises: predict the probability of measuring `00` in the state of the
lesson, customize a text drawing, plot the expectation values of an Estimator as
bars, and the three parts of milestone 2 (the Hamiltonian, the Trotter step and
the curve).

```exercise
probability-00
text-drawing
expectation-bars
milestone2-hamiltonian
milestone2-trotter
milestone2-curve
```

## To think about

- Why is `plot_bloch_multivector` no good for showing an entangled state? Which
  plot is?
- `fold=40` only changes the drawing, never the circuit. What does it change in
  text and what in matplotlib?

## Summary

- `draw` draws circuits in text, matplotlib or LaTeX, with many options.
- There are five state plots, plus LaTeX. The Bloch one does not show
  correlations.
- `plot_histogram` for Sampler; matplotlib bars for Estimator.
- `timeline.draw` shows when each operation happens, with the `target` of the
  backend.

To go further on your own:

- Plot the state of the lesson with the five functions and save each figure with
  `savefig`.
- Use `plot_histogram` with `number_to_keep=3` on a random 4-qubit circuit.
- The original IBM guides:
  [visualize-circuits](https://quantum.cloud.ibm.com/docs/en/guides/visualize-circuits),
  [plot-quantum-states](https://quantum.cloud.ibm.com/docs/en/guides/plot-quantum-states),
  [visualize-results](https://quantum.cloud.ibm.com/docs/en/guides/visualize-results)
  and
  [visualize-circuit-timing](https://quantum.cloud.ibm.com/docs/en/guides/visualize-circuit-timing).
