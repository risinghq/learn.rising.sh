# Review: from Bell to Ising

Close the unit with three quick questions and the first step of the project: the
circuit for one Trotter step of two spins.

You need what the four previous lessons cover.

## Review

**Think.** You measure the three-qubit GHZ circuit, with one H and two CNOTs,
many times. How many distinct bit strings appear?

<details>
<summary>Answer</summary>

Two: `000` and `111`. The two CNOTs copy the value of qubit 0 into the others,
so all three always agree.

</details>

**Think.** You want the expected value of $Z_0Z_1$ in the Bell state. Which
primitive do you use?

<details>
<summary>Answer</summary>

`Estimator`, which returns the expected value of an observable directly. With
`Sampler` you would have to rebuild it from the bit strings.

</details>

**Think.** You put an X on qubits 0 and 2 of a three-qubit circuit and measure
everything. Which string does Qiskit return?

<details>
<summary>Answer</summary>

`'101'`: bits 0 and 2 are 1, and bit 0 is written on the right.

</details>

## The Trotter step

Through the course you simulate a spin chain with the Ising model in a
transverse field. For two spins the Hamiltonian is

$$H = J\,Z_0Z_1 + h\,(X_0 + X_1)$$

where $J$ is the coupling and $h$ the field. One time step applies each term
separately:

$$U \approx e^{-iJ\,dt\,Z_0Z_1}\; e^{-ih\,dt\,X_0}\; e^{-ih\,dt\,X_1}$$

The gates you need already exist: `rzz(θ, a, b)` applies
$e^{-i\frac{\theta}{2}Z_aZ_b}$ and `rx(θ, q)` applies
$e^{-i\frac{\theta}{2}X_q}$. The angle you write is twice the coefficient: the
term $J\,dt$ calls for `rzz(2*J*dt, 0, 1)` and each $h\,dt$ calls for
`rx(2*h*dt, q)`.

This step uses the two ideas of the unit: composing a circuit piece by piece and
leaving the angles as parameters if you are going to vary `dt`.

## Every program follows four steps

The same shape repeats in every quantum program: map the problem to circuits and
observables, optimize the circuit for the device, run it, and postprocess the
results. Optimizing produces an ISA circuit: only basis gates and qubit pairs
the chip allows, the only thing the hardware accepts. Unit 2 develops this
pattern.

**Think.** You have an abstract circuit with a Hadamard and a CNOT and you want
the chip to run it. In which step do you adapt it to its gates and its
connectivity?

<details>
<summary>Answer</summary>

In optimize, which produces the ISA circuit. Run receives a circuit that must
already be ISA.

</details>

## Your turn

One exercise: write `trotter_step(J, h, dt)`, the Trotter step for two spins.

```exercise
trotter-step
```

## To think about

- Why `rzz(2*J*dt, 0, 1)` and not `rzz(J*dt, 0, 1)`? Explain it with the
  definition of the gate.
- A Trotter step applies each term separately. What error do you think it
  introduces compared with applying $e^{-iH\,dt}$ in one go?

## Summary

- In a GHZ the qubits always agree: only `000` and `111` come out.
- `Sampler` returns bit strings; `Estimator` returns expected values.
- Every program follows four steps: map, optimize, run and postprocess.
- A Trotter step applies `rzz` and then `rx` on each spin, with angles $2J\,dt$
  and $2h\,dt$.

To go further on your own:

- Run your `trotter_step(1.0, 0.5, 0.1)` with `Statevector` and compare the
  resulting state with the exact evolution of $H$.
