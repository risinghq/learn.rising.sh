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

- $R_X(\theta)$ with any angle.
- $R_{ZZ}(\theta)$ with $0 < \theta \leq \pi/2$.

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

The `rzz` accepts only angles in $(0, \pi/2]$. If your circuit has one outside
that range, the transpiler normally fixes it with an equivalent transformation,
through the `FoldRzzAngle` pass.

Where do they pay off? In circuits with many one- or two-qubit rotations that
are not multiples of π/2: variational ansätze and time-evolution simulation.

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

<details>
<summary>Answer</summary>

No: PEC is incompatible with fractional gates. You choose between the shorter
circuit that fractional gates give and the mitigation that PEC gives; you cannot
have both.

</details>

## Your turn

Three exercises: measure how many `cz` and `rzz` appear when you transpile the
chain for the two kinds of backend, try a special angle that shortens the
conventional decomposition, and write the parameterized Ising chain.

```exercise
compare-chain-gates
special-angle
ising-chain
```

## To think about

- A more expressive gate also changes what the transpiler can optimize. What
  would you check before trusting a circuit with fractional gates?
- Fractional gates replace the work that used to be done with pulses. What is
  lost when such a low level of control disappears?

## Summary

- Heron runs $R_X(\theta)$ with any angle and $R_{ZZ}(\theta)$ with $0 < \theta
  \leq \pi/2$.
- You turn them on by requesting the backend with `use_fractional_gates=True`.
- Fewer gates and shorter duration in circuits with many arbitrary rotations.
- Experimental: no gate twirling, PEC or PEA; the transpiler still optimizes
  them little. They replace Qiskit Pulse, removed in Qiskit 2.0.

To go further on your own:

- Repeat the Ising chain with 10 qubits and 6 steps and compare the depth on
  both backends.
- Transpile an `rzz` with angle $3\pi/4$ for the fractional backend and see how
  `FoldRzzAngle` rewrites it.
- Original guides:
  [fractional-gates](https://quantum.cloud.ibm.com/docs/en/guides/fractional-gates)
  and
  [pulse-migration](https://quantum.cloud.ibm.com/docs/en/guides/pulse-migration).
