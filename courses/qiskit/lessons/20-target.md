# Backend and Target

To produce an ISA circuit, the transpiler needs to know what the processor is
like. That information lives in two objects: the `Target`, which stores all the
constraints of the device, and the `Backend`, which holds a `Target` plus the
interface to submit jobs.

You need the previous lessons of this unit.

## The Target

The `Target` stores:

- the instructions the device runs,
- the connectivity of its qubits,
- and the timing and error information of each instruction.

The more information the `Target` has, the better the transpiler can work.
Still, many of its algorithms are stochastic, so there is no guarantee of
finding the best circuit.

## The coupling map

The coupling map is a graph. It says which qubits are connected and can run
two-qubit gates between them. Sometimes it is directed, but the transpiler can
always reverse a gate by adding one-qubit gates.

A 12-qubit `efficient_su2` with circular entanglement needs a ring: each qubit
talks to the next, and the last to the first.

### Before you run it, bet

At level 0 and with only the coupling map of `FakeSherbrooke`, the trivial
layout puts qubits one, two, three... in a line on the chip. How many `swap`
gates does routing insert?

<details>
<summary>Result</summary>

Twenty-some. With level 1, `VF2Layout` and `SabreLayout` find a layout that is
almost a ring. A couple of SWAPs remain, far fewer than at level 0.

</details>

```python
from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import efficient_su2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeSherbrooke

target = FakeSherbrooke().target
qc = efficient_su2(12, entanglement="circular", reps=1)
coupling_map = target.build_coupling_map()
for level in (0, 1):
    pm = generate_preset_pass_manager(level, coupling_map=coupling_map, seed_transpiler=12345)
    print(level, pm.run(qc).count_ops()["swap"])
```

## Supported instructions

Each computer supports a limited set of instructions, which must be universal:
any operation can be decomposed into them. The `BasisTranslator` pass does the
translation.

```python
print(sorted(target.operation_names))
```

```text
['delay', 'ecr', 'for_loop', 'id', 'if_else', 'measure', 'reset', 'rz', 'switch_case', 'sx', 'x']
```

Sherbrooke uses `rz`, `sx` and `x` on one qubit, and `ecr`, the echoed
cross-resonance gate, on two. It is the entangling part inside a CX. It also
admits `delay`, measurement, reset and control flow. Other processors use `cz`,
such as Fez, Torino or the Herons. You can pass `basis_gates` as an argument,
and the `cx` gates will be decomposed into `ecr` plus one-qubit gates.

## Device errors

The `Target` also stores the properties of each instruction on each qubit or
pair of qubits:

```python
print(target["ecr"][(1, 0)])
```

```text
InstructionProperties(duration=5.333333333333332e-07, error=0.007494257741828603)
```

The ECR between qubits 1 and 0 lasts about 533 ns and has an error of 0.75%.
Note that the ECR is directional: the pair (1, 0) is not the same as (0, 1).
With that information, the `VF2PostLayout` pass picks the physical qubits with
the least error.

You can also build a `Target` from scratch with `Target.from_configuration` and
copy the errors of another into it.

**Think.** You give the transpiler only the `coupling_map`, with no basis gates.
Is the result an ISA circuit for Sherbrooke?

<details>
<summary>Answer</summary>

No. It respects the connectivity, which is what the map is for, but it can carry
gates that the chip does not run, such as `cx` or `h`. With no basis gates there
is no translation. The simplest fix is to pass `backend` or `target`.

</details>

## Your own backend

Qiskit does not depend on the manufacturer: anyone can describe their own
device. There are two pieces:

- A `BackendV2`, with four parts: a `Target`, `max_circuits` (the maximum number
  of circuits per job), a `run` method and some default options.
- The `Target`, which you fill with `add_instruction`. For each gate, give a
  dictionary of the qubits where it is available, with its error and duration.

When the backend lives behind a service, a class of your own can deliver the
backend objects and manage the credentials.

This backend is a chain of three qubits, 0-1-2, with `rz`, `sx`, `x`,
measurement and `cz` between neighbors:

```python
from qiskit.providers import BackendV2, Options
from qiskit.transpiler import Target, InstructionProperties
from qiskit.circuit.library import XGate, SXGate, RZGate, CZGate
from qiskit.circuit import Measure, Parameter


class MyBackend(BackendV2):
    def __init__(self):
        super().__init__(name="my_backend")
        self._target = Target("chain of 3", num_qubits=3)
        self._target.add_instruction(
            RZGate(Parameter("t")),
            {(q,): InstructionProperties(error=0.0, duration=0.0) for q in range(3)},
        )
        for gate in (XGate(), SXGate(), Measure()):
            self._target.add_instruction(gate, {(q,): None for q in range(3)})
        self._target.add_instruction(
            CZGate(),
            {(0, 1): InstructionProperties(error=5e-3), (1, 2): InstructionProperties(error=5e-3)},
        )

    @property
    def target(self):
        return self._target

    @property
    def max_circuits(self):
        return None

    @classmethod
    def _default_options(cls):
        return Options(shots=1024)

    def run(self, circuit, **kwargs):
        raise NotImplementedError


qc = QuantumCircuit(3)
qc.h(0)
qc.cx(0, 2)
print(sorted(transpile(qc, MyBackend()).count_ops()))
```

```text
['cz', 'rz', 'sx']
```

The result uses only basis gates that you declared in the `Target`.

The `cx` joins qubits 0 and 2, which are not neighbors in the chain. The
transpiler places them on two contiguous physical qubits, so no SWAP is needed,
and it translates the `cx` to a `cz` plus one-qubit gates. The `x` is in the
`Target`, but the transpiler only uses it when a sequence of one-qubit gates is
equivalent, up to Z rotations, to an `x`. Here none is, which is why it does not
appear. Everything came from the information in the `Target`.

## A multi-chip backend

The original guide builds a more ambitious backend: three chips, each with heavy
hex connectivity, generated with the `rustworkx` library. Inside each chip the
two-qubit gate is `cz`. Between chips it is `ecr`, on a single link. When you
transpile a 50-qubit GHZ, the result mixes the two gates and needs SWAPs to
cross between chips.

`plot_gate_map` and `plot_circuit_layout` draw these devices and which qubits
the circuit used. They need Graphviz. With `rustworkx` you can invent any
geometry, such as a 20 × 20 torus.

**Think.** A backend is a `Target` plus the way to run circuits. Which part of
the backend cannot change the transpiled circuit?

<details>
<summary>Answer</summary>

The `run` method. It only sends jobs to the device. The transpiler reads the
`Target`, not `run`.

</details>

## Your turn

Three exercises. Complete the three-qubit backend from the lesson so that it
translates a `cx` between the ends without a SWAP. Remove the broken pair of a
ring from the `Target` so that the transpiler avoids it. Write a function that
builds the `Target` of a chain of any size.

```exercise
my-backend
broken-ring
chain-n
```

## To think about

- A qubit on your chip becomes noisy in the middle of the day. What would you
  change in the `Target` so that the transpiler avoids it, and what would you
  lose?
- Your Ising chain has neighbors in a line. What would a `Target` need so that
  the transpiler needs no SWAP with it?

## Summary

- A backend is a `Target` plus the way to run.
- The `Target` describes instructions, connectivity, errors and timings.
- The coupling map decides how many SWAPs will be needed.
- With `add_instruction` you can describe any device, real or imaginary.

To go further on your own:

- Extend `MyBackend` to a chain of 5 qubits and transpile a 5-qubit GHZ. How
  many SWAPs are needed?
- Copy the `FakeLOCCBackend` from the original guide and draw it with
  `plot_gate_map` (needs Graphviz).
- Original guides:
  [represent quantum computers](https://quantum.cloud.ibm.com/docs/en/guides/represent-quantum-computers)
  ·
  [custom backend](https://quantum.cloud.ibm.com/docs/en/guides/custom-backend).
