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

The $Z Z$ term aligns neighboring spins and the $X$ term makes them rotate. The
question the project answers is how the magnetization evolves when you switch
the field on suddenly. For two spins the Hamiltonian is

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
shrinks. The fidelity $| chevron.l psi_(e x a c t) | psi_(T r o t t e r)
chevron.r |^2$ measures it: 1 means the two states are the same.

**Think.** You put an X on qubits 0 and 2 of a three-qubit circuit and measure
everything. Which string does Qiskit return?

<details>
<summary>Answer</summary>

`'101'`: bits 0 and 2 are 1, and bit 0 is written on the right. The project
reads the magnetization of each spin from these strings, so the order matters.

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

<details>
<summary>Answer</summary>

In optimize, which produces the ISA circuit. Run receives a circuit that must
already be ISA.

</details>

```exercise
two-spin-hamiltonian
trotter-step
trotter-fidelity
```

## To think about

- Why `rzz(2*J*dt, 0, 1)` and not `rzz(J*dt, 0, 1)`? Explain it with the
  definition of the gate.
- How does the fidelity change when you halve `dt`? And when $h = 0$?

## Summary

- The project simulates $H = J sum_i Z_i Z_(i + 1) + h sum_i X_i$.
- A Trotter step applies `rzz` on each bond and `rx` on each spin, with angles
  $2 J thin d t$ and $2 h thin d t$.
- The step is not exact because the terms do not commute; the fidelity measures
  the error.
- Every program follows four steps: map, optimize, run and postprocess.
