# Review: when to trust a simulation

Three quick questions about the unit and then a question from the Ising project:
up to which instant a noisy simulation keeps following the exact curve.

You need the four previous lessons of the unit.

## Three quick questions

**Think.** You want the magnetization of a spin chain at one instant, that is,
the expectation value of an observable. Which primitive do you use?

<details>
<summary>Answer</summary>

`Estimator`: it returns expectation values directly. `Sampler` returns bit
strings, not expectation values.

</details>

**Calculate.** A circuit has 20 `cx` gates and each one goes wrong with
probability $p = 0.02$. What is the probability, from 0 to 1, that no error
happens?

<details>
<summary>Answer</summary>

$(1 - 0.02)^{20} = 0.98^{20} \approx 0.668$. Each noisy gate multiplies the
survival by $1 - p$.

</details>

**Think.** Your circuit has 40 qubits, uses only `h`, `s` and `cx`, and then
measures. Which `AerSimulator` method do you use: `statevector`, `stabilizer` or
`density_matrix`?

<details>
<summary>Answer</summary>

`stabilizer`. The circuit is Clifford and it is simulated with the stabilizer
formalism, without storing $2^{40}$ amplitudes. `statevector` does not fit in
the memory of a normal machine, and `density_matrix` needs even more.

</details>

## Your turn

The Ising project question. You simulated the magnetization with noise and
without noise. To know how many steps to ask a QPU for, you need the instant at
which the noisy version drifts too far from the exact one: the first time the
difference exceeds a tolerance.

```exercise
validity-time
```

## To think about

- On the same noisy curve, does a tolerance of 0.02 or one of 0.1 last more
  steps? Which tolerance would you choose for the experiment?
- The validity time tells you up to when the noisy simulation approximates the
  exact one. What does it tell you about the real QPU?

## Summary

- `Estimator` gives expectation values. `Sampler` gives bit strings.
- Each noisy gate multiplies the survival: $(1 - p)^{n}$.
- The `stabilizer` method simulates Clifford circuits with many qubits.
- `validity_time` marks up to when you can trust a noisy simulation.

To go further on your own:

- Compute `validity_time` for tolerances of 0.02, 0.05 and 0.1 on the same noisy
  curve. How does the instant change?
