# Integrating external quantum resources

Qiskit is not only for IBM hardware. Any organization that offers quantum
resources can integrate them into Qiskit and so reach all its users. This page
shows the pieces: a `BackendV2` with its `Target` and the execution primitives.

You need no account: everything runs on your machine with `rising` and its `web`
extra.

## What a provider needs

Two things:

- A service that gives access to the **backends**, with a `Target` object that
  describes connectivity, basis gates and number of qubits, so that users can
  transpile.
- An **execution** interface that implements the Qiskit primitives,
  `BaseSamplerV2` and `BaseEstimatorV2`.

## A minimal BackendV2

The core of a `BackendV2` is its `Target`. Let us build one for an imaginary
three-qubit QPU in a line:

```python
from qiskit.circuit import Parameter, Measure
from qiskit.circuit.library import CZGate, RZGate, SXGate, XGate
from qiskit.providers import BackendV2, Options
from qiskit.transpiler import Target, InstructionProperties


class MyQPU(BackendV2):
    def __init__(self):
        super().__init__(name="my_qpu")
        self._target = Target(num_qubits=3)
        theta = Parameter("θ")
        for gate in (RZGate(theta), SXGate(), XGate(), Measure()):
            self._target.add_instruction(
                gate,
                {(q,): InstructionProperties(error=1e-4) for q in range(3)},
            )
        self._target.add_instruction(
            CZGate(),
            {(0, 1): InstructionProperties(error=1e-2), (1, 2): InstructionProperties(error=1e-2)},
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

    def run(self, run_input, **options):
        raise NotImplementedError("the job would be sent to the service here")


backend = MyQPU()
print(backend.num_qubits, backend.operation_names, backend.coupling_map.get_edges())
```

```text
3 ['rz', 'sx', 'x', 'measure', 'cz'] EdgeList[(0, 1), (1, 2)]
```

The one-qubit gates, `RZ`, `√X` and `X`, and the measurement live on the three
qubits, with their error; the `CZ` only on the pairs (0, 1) and (1, 2). The
class must offer `target`, the maximum number of circuits per job, the default
options and `run`, which in a real provider would send the job to its service.
With that, the backend already reports its qubits, its operations and its
coupling map.

### Before you transpile, bet

This circuit applies a Hadamard to qubit 0 and a CNOT between qubit 0 and
qubit 2. But on our QPU those two qubits are not connected: there are only links
between 0 and 1, and between 1 and 2. How many CZ gates do you think the
transpiled circuit will have?

<details>
<summary>Result</summary>

Just one. The transpiler placed the logical qubits on neighboring physical ones;
no SWAP was needed.

</details>

## Transpile for MyQPU

```python
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager

qc = QuantumCircuit(3)
qc.h(0)
qc.cx(0, 2)
isa = generate_preset_pass_manager(1, backend=backend, seed_transpiler=1).run(qc)
print(dict(isa.count_ops()))
```

```text
{'rz': 6, 'sx': 3, 'cz': 1}
```

You get a single CZ, along with six `rz` rotations and three `sx`: the
transpiler placed logical qubits 0 and 2 on physical qubits 1 and 0, which are
neighbors. The CNOT was translated into a CZ surrounded by one-qubit gates,
because the CZ is the only two-qubit gate the `Target` declares.

## Implement the primitives

To execute, the provider implements the base classes of the primitives. A custom
Estimator inherits from `BaseEstimatorV2` and its `run` receives PUBs and a
precision:

```python
from qiskit.primitives import BaseEstimatorV2, BasePrimitiveJob


class EstimatorImplementation(BaseEstimatorV2):
    def __init__(self, *, backend, options):
        self._backend = backend
        self._options = options
        self._default_precision = 0.01

    def run(self, pubs, *, precision=None):
        # 1. default precision  2. validate PUBs
        # 3. create a BasePrimitiveJob  4. send it to the service
        ...
```

The steps: set a default precision if none is given, validate the format of the
PUBs, create a job that inherits from `BasePrimitiveJob` and send it to the
service. The results are returned with Qiskit's structures: `DataBin`,
`PubResult` and `PrimitiveResult`.

As a reference, Qiskit includes `BackendSamplerV2` and `BackendEstimatorV2`,
which turn any backend with `run` into primitives. If `run` delegates to a local
simulator, the backend already works:

```python
from qiskit.primitives import BackendSamplerV2
from qiskit.providers.basic_provider import BasicSimulator


class SimulatedQPU(MyQPU):
    def run(self, run_input, **options):
        return BasicSimulator().run(run_input, **options)


sampler = BackendSamplerV2(backend=SimulatedQPU())
ghz = QuantumCircuit(3)
ghz.h(0)
ghz.cx(0, 1)
ghz.cx(1, 2)
ghz.measure_all()
result = sampler.run([ghz], shots=256).result()
print(sorted(result[0].data.meas.get_counts()))
```

```text
['000', '111']
```

## From BackendV1 to BackendV2

`BackendV1` is deprecated. If you only use `qiskit-ibm-runtime` and Aer, you do
not have to do anything: they already use `BackendV2`. If you use another
provider that updated, some accesses change. The idea: `BackendV1` kept the
information in `configuration()` and `properties()`; `BackendV2` gathers it in
the `Target`, with flat attributes.

| BackendV1                         | BackendV2                             |
| --------------------------------- | ------------------------------------- |
| `configuration().n_qubits`        | `num_qubits`                          |
| `configuration().basis_gates`     | `operation_names`                     |
| `configuration().coupling_map`    | `coupling_map` (`CouplingMap` object) |
| `configuration().max_experiments` | `max_circuits`                        |
| `properties().t1(0)`              | `qubit_properties(0).t1`              |
| `properties().readout_error(0)`   | `target["measure"][(0,)].error`       |

One detail: `coupling_map` now returns a `CouplingMap` object, not a list of
edges, and it is only a partial view of the `Target`.

**Think.** Your `BackendV1` code says
`rate = backend.properties().readout_error(3)`. What is the equivalent in
`BackendV2`?

<details data-kind="written" data-id="readout-error-v2">
<summary>Answer</summary>

`backend.target["measure"][(3,)].error`: the readout error is the error of the
`measure` instruction on that qubit, inside the `Target`. `QubitProperties` only
has `t1`, `t2` and `frequency`.

- Reads the error from `backend.target["measure"][(3,)]`.
- Says readout error is a property of the `measure` instruction.
- Notes that `QubitProperties` holds only `t1`, `t2` and `frequency`.

</details>

## The transpiler believes your Target

The transpiler never sees the hardware. It only sees the numbers you declare. To
check what they change, build the same line twice. In the first, the pair (0, 1)
is 50 times worse than (1, 2). In the second, the errors are missing:

```python
def line(errors):
    target = Target(num_qubits=3)
    for gate in (RZGate(Parameter("θ")), SXGate(), XGate(), Measure()):
        target.add_instruction(gate, {(q,): None for q in range(3)})
    target.add_instruction(
        CZGate(),
        {edge: InstructionProperties(error=error) for edge, error in zip([(0, 1), (1, 2)], errors)},
    )
    return target


bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)


def pair_used(target, level):
    isa = generate_preset_pass_manager(level, target=target, seed_transpiler=1).run(bell)
    gate = next(i for i in isa.data if i.operation.name == "cz")
    return sorted(isa.find_bit(q).index for q in gate.qubits)


for name, errors in (("declared", (0.05, 0.001)), ("missing", (None, None))):
    target = line(errors)
    print(f"{name:9}", [pair_used(target, level) for level in range(4)])
```

```text
declared  [[0, 1], [0, 1], [1, 2], [1, 2]]
missing   [[0, 1], [0, 1], [0, 1], [0, 1]]
```

Each list goes from level 0 to level 3. With the errors declared, levels 2 and 3
move the circuit to the good pair. Levels 0 and 1 stay on (0, 1): the circuit
already fits there, and they do not look for anything better. Without errors, no
level can know that one pair is worse, and your users get the bad one with no
warning.

## What goes wrong

**The durations are missing.** The circuit transpiles, and the failure comes
later, when someone asks how long it takes:

```python
from qiskit.exceptions import QiskitError

try:
    isa.estimate_duration(backend.target)
except QiskitError as error:
    print(error)
```

```text
'Duration not found for rz on qubits: [Qubit(1)]'
```

Declare a duration for every instruction, also for `rz`, where it is 0.

**The basis is not universal.** A `Target` with only `cz` and `measure` is
valid, but the transpiler cannot write an `h` with them. It stops with
`Unable to translate the operations in the circuit`. Transpile a circuit with
one-qubit rotations and a CNOT as the first test of your provider.

**The errors are old.** A `Target` written by hand never changes, and the
machine does. Build it from the last calibration each time the user asks for the
backend.

**You declare a direction that does not exist.** `(0, 1)` and `(1, 0)` are two
different entries. For a CZ it does not matter, because the gate is symmetric.
For a CX, declare only the directions that the hardware has, and the transpiler
adds the gates to turn the others around.

```exercise
create-target
target-durations
simulated-run
missing-properties
```

## To think about

- If the `Target` of `MyQPU` declared `CX` instead of `CZ`, what would change in
  the transpiled circuit and what would not? Which part of the provider stays
  the same?
- A `BackendV2` only describes the hardware and the execution goes in `run`. Why
  do you think Qiskit separates those two things?

## Summary

- A provider offers a `BackendV2` with its `Target`: connectivity, basis gates,
  errors and durations.
- Execution is exposed by implementing `BaseSamplerV2` and `BaseEstimatorV2`.
- Results use Qiskit's structures: `DataBin`, `PubResult`, `PrimitiveResult`,
  `BasePrimitiveJob`.
- From `BackendV1` to `BackendV2`: `configuration()` and `properties()` move to
  the `target` and to flat attributes.

To go further on your own:

- Add durations to the instructions of `MyQPU` and estimate the duration of a
  circuit with `estimate_duration`.
- Wrap `MyQPU` with `BackendSamplerV2`, implementing `run` with an Aer
  simulator.
- Original guides:
  [create-a-provider](https://quantum.cloud.ibm.com/docs/en/guides/create-a-provider)
  ·
  [qiskit-backendv1-to-v2](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-backendv1-to-v2).
