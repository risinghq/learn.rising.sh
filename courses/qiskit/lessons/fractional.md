# Fractional gates

Heron processors run two rotations directly, without decomposing them: `rx` with
any angle and `rzz` with angles between 0 and π/2. You will see when they pay
off, how to turn them on and what they do not combine with.

You need to know how to transpile a circuit for a backend, from the previous
units.

## Direct rotations

IBM's basis gates have been `cz`, `x`, `rz`, `sx` and identity. With them, an
`rx` of any angle needs several `rz` and `sx`, and an `rzz` needs two `cz` and
several single-qubit gates.

Fractional gates run those rotations directly:

- $R_X ( theta )$ with any angle.
- $R_(Z Z) ( theta )$ with $0 < theta <= pi / 2$.

Running them directly cuts by up to half the duration and the error of
single-qubit rotations, and avoids decomposing the `rzz` into `cz`.

## Turning them on

Although `rx` and `rzz` are in Qiskit's standard library, they run directly only
on certain processors, and you must request the backend with
`use_fractional_gates=True`. That way the `Target` includes them and the
transpiler can use them.

```python no-run
backend = service.backend("ibm_kingston", use_fractional_gates=True)
service.backends(use_fractional_gates=True)
service.least_busy(use_fractional_gates=True)  # since 0.48
```

Fake backends come with them off; you turn them on by refreshing their
configuration with the service,
`fake_backend.refresh(service=service, use_fractional_gates=True)`. One detail:
the error the `Target` reports for the fractional gates is a copy of the one for
the equivalent conventional gate, because they are not measured separately yet.

## Example: an Ising chain

The guide simulates the dynamics of an Ising chain: layers of `rx` followed by
layers of `rzz` between neighbors, three time steps and five qubits. Each step
applies four `rzz`, one per pair of neighbors, and without fractional gates each
`rzz` decomposes into two `cz`.

### Before you transpile, bet

Twelve `rzz` in total and two `cz` for each. How many `cz` do you think the
conventional backend will need?

<details>
<summary>Result</summary>

Twenty-four, and almost nine microseconds of duration. With fractional gates:
twelve `rzz`, no `cz` and $1.2$ microseconds, about seven times shorter.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.providers.fake_provider import GenericBackendV2
from qiskit.transpiler import generate_preset_pass_manager

n, steps = 5, 3
ising = QuantumCircuit(n)
for _ in range(steps):
    for q in range(n):
        ising.rx(0.1, q)
    for q in range(1, n - 1, 2):
        ising.rzz(0.1, q, q + 1)
    for q in range(0, n - 1, 2):
        ising.rzz(0.1, q, q + 1)
    ising.barrier()

conventional = GenericBackendV2(n, basis_gates=["cz", "rz", "sx", "x"], seed=1)
fractional = GenericBackendV2(n, basis_gates=["cz", "rz", "sx", "x", "rx", "rzz"], seed=1)
for name, backend in (("conventional", conventional), ("fractional", fractional)):
    isa = generate_preset_pass_manager(3, backend=backend, scheduling_method="alap").run(ising)
    print(
        name,
        isa.count_ops().get("cz", 0),
        isa.count_ops().get("rzz", 0),
        round(isa.estimate_duration(backend.target, unit="s") * 1e6, 2),
        "µs",
    )
```

```text
conventional 24 0 8.98 µs
fractional 0 12 1.24 µs
```

## Angle restriction

The `rzz` accepts only angles between 0 and π/2. Any other angle can be folded
into that range, because two identities change the angle and cost only
single-qubit gates:

- A turn of π is a `z` on each qubit, up to a global phase.
- An `x` on one qubit, before and after, changes the sign of the angle.

The `Target` of a real processor declares the limit, and the transpiler folds
the angles that it knows. The pass that does it is `FoldRzzAngle`, and you can
run it alone:

```python
from qiskit.transpiler import PassManager
from qiskit_ibm_runtime.transpiler.passes import FoldRzzAngle

fold = PassManager([FoldRzzAngle()])
for theta in (0.4, -0.3, 2.0):
    wide = QuantumCircuit(2)
    wide.rzz(theta, 0, 1)
    steps = fold.run(wide).data
    print(theta, [(s.name, *(round(float(p), 2) for p in s.params)) for s in steps])
```

```text
0.4 [('rzz', 0.4)]
-0.3 [('x',), ('rzz', 0.3), ('x',)]
2.0 [('rz', 3.14), ('x',), ('rz', 3.14), ('rzz', 1.14), ('x',)]
```

There is still one `rzz` in each case. An `rz` of π is a `z`, up to a global
phase.

## How much you gain

It depends on the gate. Each line of the output has two pairs, first for the
conventional backend and then for the fractional one. A pair holds the number of
two-qubit gates and the number of single-qubit gates:

```python
from math import pi


def gates(circuit, backend):
    isa = generate_preset_pass_manager(3, backend=backend, seed_transpiler=1).run(circuit)
    two = isa.num_nonlocal_gates()
    return two, isa.size() - two


for name, angles in [("rzz", [0.1]), ("rzz", [pi / 2]), ("rxx", [0.3]), ("cp", [0.5]), ("cx", [])]:
    circuit = QuantumCircuit(2)
    getattr(circuit, name)(*angles, 0, 1)
    print(name, *angles, gates(circuit, conventional), gates(circuit, fractional))
```

```text
rzz 0.1 (2, 9) (1, 0)
rzz 1.5707963267948966 (1, 4) (1, 0)
rxx 0.3 (2, 10) (1, 12)
cp 0.5 (2, 8) (1, 2)
cx (1, 5) (1, 4)
```

An angle that is not special saves one two-qubit gate of every two. A `cx` saves
nothing: it already is one `cz`. So is an `rzz` of π/2. Fractional gates pay off
in circuits with many rotations of arbitrary angle, such as variational ansätze
and time evolution. They do not help a circuit made of `cx` and `h`.

In error, take 0.0039 per two-qubit gate, the median `cz` of the previous
lesson. The 24 `cz` of the Ising chain fail in $1 - 0.9961^24$, 9 % of the
shots, and the 12 `rzz` in 4.6 %. This assumes that an `rzz` has the error of a
`cz`, which is also what the `Target` assumes.

## When not to use them

Fractional gates are experimental: the behavior of the option may change. The
transpiler still makes little use of `rzz` in its optimizations, so you will
have to take more care with the circuit design. And they do not combine with
every technique:

| With fractional gates       | Compatible? |
| --------------------------- | ----------- |
| gate twirling               | no          |
| TREX (measurement twirling) | yes         |
| PEC                         | no          |
| ZNE with PEA                | no          |
| dynamic circuits            | no          |

## Goodbye to Qiskit Pulse

With the arrival of fractional gates, IBM withdrew pulse-level control from its
processors, and the `qiskit.pulse` module was removed in Qiskit 2.0. The most
common use of pulses was precisely to build more efficient one- and two-qubit
rotations, by modifying the ECR or RX pulses, and fractional gates now cover
that. For everything else (modeling the device physics, simulating pulse
programs or optimizing them) there is the Qiskit Dynamics package, from the
ecosystem.

**Think.** You want to run a VQE with many `rx` and `rzz` and mitigate it with
PEC. Do you turn on fractional gates?

<details data-kind="written" data-id="vqe-pec">
<summary>Answer</summary>

No: PEC is incompatible with fractional gates. You choose between the shorter
circuit that fractional gates give and the mitigation that PEC gives; you cannot
have both.

- Answers no.
- Gives the reason: PEC and fractional gates are incompatible.
- Names the trade: a shorter circuit against PEC's mitigation.

</details>

## What goes wrong

**A parameter hides the angle.** The transpiler can fold only an angle that it
knows. In a variational circuit the angle is a `Parameter` when you transpile,
and its value arrives later:

```python
from qiskit.circuit import Parameter

theta = Parameter("theta")
ansatz = QuantumCircuit(2)
ansatz.rzz(theta, 0, 1)

folded = fold.run(ansatz)
bound = folded.assign_parameters({theta: -0.3})
print([(step.name, *step.params) for step in bound.data])
```

```text
[('rzz', -0.3)]
```

An optimizer reaches a negative angle in its first steps. The runtime client
checks the values before it sends the job and raises `IBMInputValueError`, so
you lose the iteration and not the minutes of processor. Limit the optimizer to
the range from 0 to π/2, or bind the values first and fold after.

**The test backend does not know the limit.** `GenericBackendV2` accepts an
`rzz` of any angle and transpiles it without a change. A circuit that passes
there can fail on the real processor. Run `FoldRzzAngle` yourself when you test
with a generic backend.

```exercise
compare-chain-gates
special-angle
ising-chain
fold-rzz
```

## To think about

- A more expressive gate also changes what the transpiler can optimize. What
  would you check before trusting a circuit with fractional gates?
- Fractional gates replace the work that used to be done with pulses. What is
  lost when such a low level of control disappears?

## Summary

- Heron runs $R_X ( theta )$ with any angle and $R_(Z Z) ( theta )$ with $0 <
  theta <= pi / 2$.
- You turn them on by requesting the backend with `use_fractional_gates=True`.
- An arbitrary two-qubit rotation needs one gate and not two. A `cx` gains
  nothing.
- An angle outside the range is folded with `x` and `z`, but only if its value
  is known when you transpile.
- Experimental: no gate twirling, PEC, PEA or dynamic circuits; the transpiler
  still optimizes them little. They replace Qiskit Pulse, removed in Qiskit 2.0.

To go further on your own:

- Repeat the Ising chain with 10 qubits and 6 steps and compare the depth on
  both backends.
- Fold an `rzz` with angle $pi$ with `FoldRzzAngle`. How many `rzz` remain, and
  why?
- Original guides:
  [fractional-gates](https://quantum.cloud.ibm.com/docs/en/guides/fractional-gates)
  and
  [pulse-migration](https://quantum.cloud.ibm.com/docs/en/guides/pulse-migration).
