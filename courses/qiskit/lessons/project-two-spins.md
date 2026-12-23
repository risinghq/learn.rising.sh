# Project: two spins

Each unit of this course ends with a step of one project: simulate a spin chain,
the Ising model in a transverse field, and run it on a real quantum computer.
This first step simulates two spins for one time step.

You need what the four previous lessons cover.

## The model

The Hamiltonian of a chain of spins is

$$
H = J sum_i Z_i Z_(i + 1) + h sum_i X_i
$$

With $J > 0$ the $Z Z$ term has its lowest energy when neighboring spins point
opposite ways, and the $X$ term makes each spin rotate. The question the project
answers is how the magnetization evolves when you switch the field on suddenly.
For two spins the Hamiltonian is

$$
H = J thin Z_0 Z_1 + h thin ( X_0 + X_1 )
$$

where $J$ is the coupling and $h$ the field.

## The Trotter step

Exponentiating $H$ in one go is exact, but a circuit cannot do it for a long
chain. One Trotter step applies each term separately:

$$
U approx e^(- i J thin d t thin Z_0 Z_1) thick e^(- i h thin d t thin X_0) thick e^(- i h thin d t thin X_1)
$$

The gates you need already exist: `rzz(θ, a, b)` applies $e^(- i (theta)/2 Z_a
Z_b)$ and `rx(θ, q)` applies $e^(- i (theta)/2 X_q)$. The angle you write is
twice the coefficient: the term $J thin d t$ calls for `rzz(2*J*dt, 0, 1)` and
each $h thin d t$ calls for `rx(2*h*dt, q)`.

The two terms do not commute, so the step has an error. It shrinks as $d t$
shrinks. To check it, compute the exact state with `expm` from `scipy.linalg`,
which two spins allow. The fidelity $| chevron.l psi_(e x a c t) | psi_(T r o t
t e r) chevron.r |^2$ measures it: 1 means the two states are the same.

## How many steps

To reach time $T$ you repeat the step $r$ times with $d t = T / r$. With $J =
h = T = 1$ and both spins starting up, one step leaves an infidelity of 0.363,
two steps 0.055, ten steps 0.0019 and thirty steps 0.0002. The error of the
whole run falls as $1 / r^2$, so on a simulator more steps is always better.

On a chip each step costs two CZ gates, both for the `rzz`, and every CZ fails
with some probability $epsilon$. The run survives all of them with probability
$(1 - epsilon)^(2 r)$, so the gate error grows with $r$ while the Trotter error
shrinks. The sum has a minimum.

```figure
trotter-budget
```

The numbers come from FakeFez, a copy of the calibration of IBM's Fez chip. Its
CZ errors run from 0.28% on the best tenth of pairs to 1.43% on the worst tenth,
which includes 7 broken pairs of the 176. The median is 0.39%. On the pair
q0–q1, at 1.02%, a noisy simulation of the run gives a total error of 0.374 at
one step, 0.081 at three, 0.186 at ten and 0.322 at twenty. Three steps is the
best this pair can do, and ten steps are worse than two.

Count the gates yourself before you trust a step count:

```python
from qiskit import QuantumCircuit, transpile
from qiskit_ibm_runtime.fake_provider import FakeFez


def trotter(steps, J=1.0, h=1.0, T=1.0):
    dt = T / steps
    qc = QuantumCircuit(2)
    for _ in range(steps):
        qc.rzz(2 * J * dt, 0, 1)
        qc.rx(2 * h * dt, 0)
        qc.rx(2 * h * dt, 1)
    return qc


backend = FakeFez()
for level in (1, 2):
    isa = transpile(
        trotter(5),
        backend,
        optimization_level=level,
        initial_layout=[0, 1],
        seed_transpiler=1,
    )
    print(level, isa.count_ops()["cz"])
print(round(backend.target["cz"][(0, 1)].error, 4))
```

```text
1 10
2 2
0.0102
```

At level 1 five steps cost ten CZ. At level 2, the default, the transpiler
multiplies the whole circuit into one two-qubit unitary and rebuilds it with two
CZ. Any two-qubit circuit needs at most three, so two spins hide the cost that a
chain of ten spins pays in full.

**Think.** You put an X on qubits 0 and 2 of a three-qubit circuit and measure
everything. Which string does Qiskit return?

<details data-kind="written" data-id="bit-string">
<summary>Answer</summary>

`'101'`: bits 0 and 2 are 1, and bit 0 is written on the right. The project
reads the magnetization of each spin from these strings, so the order matters.

- Gives `'101'`.
- Says bit 0 is written on the right.
- Says the project reads each spin from these strings, so order matters.

</details>

## Every program follows four steps

The same shape repeats in every quantum program: map the problem to circuits and
observables, optimize the circuit for the device, run it, and postprocess the
results. Optimizing produces an ISA circuit: only basis gates and qubit pairs
the chip allows, the only thing the hardware accepts. Unit 2 develops this
pattern, and the project follows it to the end.

**Think.** You have an abstract circuit with a Hadamard and a CNOT and you want
the chip to run it. In which step do you adapt it to its gates and its
connectivity?

<details data-kind="written" data-id="adapt-step">
<summary>Answer</summary>

In optimize, which produces the ISA circuit. Run receives a circuit that must
already be ISA.

- Picks the optimize step.
- Says it produces the ISA circuit.
- Says run needs a circuit that is already ISA.

</details>

## What goes wrong

- **The angle without the 2.** `rzz(J*dt, 0, 1)` evolves for half the time. The
  circuit runs and the fidelity stays high at small $d t$, because both states
  barely move. Compare at a large $d t$, where the error shows.
- **More steps on a chip.** The Trotter error falls as $1 / r^2$ but the gate
  error grows as $2 r epsilon$. Past the minimum each step adds more error than
  it removes.
- **Gate counts from two spins.** The default transpiler rebuilds any two-qubit
  circuit with at most three CZ. Count gates at `optimization_level=1`, or on
  three or more spins, before you budget a longer chain.
- **Reading the spins backwards.** The magnetization of spin $k$ is character
  `-1 - k` of each count string. A chain with the same field on every spin hides
  the mistake until you flip one spin at the start.

```exercise
two-spin-hamiltonian
trotter-step
trotter-fidelity
```

## To think about

- Why `rzz(2*J*dt, 0, 1)` and not `rzz(J*dt, 0, 1)`? Explain it with the
  definition of the gate.
- How does the fidelity change when you halve `dt`? And when $h = 0$?
- At a CZ error of 1% the best is three steps. Where does the minimum move when
  the run lasts to $T = 2$?

## Summary

- The project simulates $H = J sum_i Z_i Z_(i + 1) + h sum_i X_i$.
- A Trotter step applies `rzz` on each bond and `rx` on each spin, with angles
  $2 J thin d t$ and $2 h thin d t$.
- The step is not exact because the terms do not commute; the fidelity measures
  the error.
- The Trotter error falls as $1 / r^2$ and the gate error grows with $2 r$ CZ,
  so on a chip there is a best step count: three on a pair with 1% CZ error.
- The default transpiler compresses two spins to at most three CZ; count gates
  at level 1 or on a longer chain.
- Every program follows four steps: map, optimize, run and postprocess.
