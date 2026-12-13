# Suppression: dynamical decoupling and twirling

Suppression tries to make the circuit suffer less noise before you read the
result. This lesson covers two techniques the service can apply when it runs:
dynamical decoupling and Pauli twirling. They are not magic gates added at no
cost: they can help in the right case and make a circuit that is already very
busy worse.

You need to know how to transpile for a specific backend and how to count the
operations of a circuit.

## Dynamical decoupling

When the circuit is scheduled, a qubit can spend a while with no gates while
others keep working. During that wait, unwanted interactions can build up a
phase error.

Dynamical decoupling inserts a pulse sequence in that gap. The sequence is built
so that, in the ideal case, the whole equals the identity; physically, it helps
cancel part of the unwanted interaction:

$$\text{gate} \;\to\; \text{wait} \;\to\; \underbrace{X \cdot X}_{=\,\mathbb{1}} \;\to\; \text{gate}$$

### Place a bet before filling the gaps

The test circuit has three qubits: an H, three CNOTs between qubits 0 and 1, a
CNOT between 1 and 2, and a final H. It is transpiled for a fake five-qubit
backend with a fixed layout and no optimization, so the waits are those of the
original circuit.

We will fill the gaps with the XX sequence. What do you expect?

1. No pulse: there are no gaps.
2. 2 X pulses and the same operation.
3. 4 X pulses and the same operation.
4. 2 X pulses and a different operation.

```python
from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import XGate
from qiskit.quantum_info import Operator
from qiskit.transpiler import PassManager
from qiskit.transpiler.passes import ALAPScheduleAnalysis, PadDynamicalDecoupling
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

fake = FakeManilaV2()
logical = QuantumCircuit(3)
logical.h(0)
for _ in range(3):
    logical.cx(0, 1)
logical.cx(1, 2)
logical.h(2)
isa = transpile(logical, fake, optimization_level=0, initial_layout=[0, 1, 2], seed_transpiler=1)

pm = PassManager(
    [
        ALAPScheduleAnalysis(target=fake.target),
        PadDynamicalDecoupling(target=fake.target, dd_sequence=[XGate(), XGate()]),
    ]
)
with_dd = pm.run(isa)


def x_pulses(qc):
    return sum(1 for inst in qc.data if inst.operation.name == "x")


print("X pulses added:", x_pulses(with_dd) - x_pulses(isa))
print("same operation:", Operator(isa).equiv(Operator(with_dd)))
```

```text
X pulses added: 2
same operation: True
```

<details>
<summary>Result</summary>

It was option 2. `ALAPScheduleAnalysis` schedules the circuit and
`PadDynamicalDecoupling` fills the gaps with the two-X sequence: 2 pulses are
added and the operation is the same. Decoupling only fills waits with an
identity; whether it helps on a real device depends on how well calibrated those
pulses are.

</details>

## The sequence depends on the device

There is no single best sequence for every circuit:

| Option | Idea                                       |
| ------ | ------------------------------------------ |
| `XX`   | two X pulses during the idle interval      |
| `XpXm` | positive and negative X rotations          |
| `XY4`  | a longer sequence that interleaves X and Y |

The duration and calibration of the pulses matter: a mathematical identity does
not turn imperfect pulses into perfect ones.

Dynamical decoupling is most promising when there are long gaps and idle qubits.
If operations already fill almost all the time, there may be nothing to protect.
And if the inserted pulses have significant errors, adding them can make the
result worse. It is best to compare on a small problem and look at both quality
and run time.

## Pauli twirling

Twirling adds randomly chosen Pauli gates before and after certain gates,
usually two-qubit ones. The Paulis are chosen in pairs so that the total ideal
operation is preserved:

$$P_L \, G \, P_R = G$$

What changes is the representation of the noise: when you average the variants,
a hard coherent error can behave like a Pauli channel. The output gathers
samples from many randomized circuits; averaging reduces sensitivity to some
coherences, at the cost of more variants.

| What is preserved       | What is randomized                 |
| ----------------------- | ---------------------------------- |
| the ideal gate `G`      | how the noise is distributed       |
| the goal of the circuit | which variant each shot comes from |

### Place a bet before randomizing

Let us check that twirling preserves the ideal operation. For each variant we
pick a random Pauli and put it before the CNOT, and after it we put the Pauli
that results from pushing it through the CNOT. We generate 40 variants. How many
implement exactly the same operation as a CNOT alone?

1. All 40.
2. About 20, half.
3. Only those that pick the identity before.
4. None: they are different circuits.

```python
import numpy as np
from qiskit.circuit.library import CXGate
from qiskit.quantum_info import Pauli

rng = np.random.default_rng(3)


def variant():
    before = Pauli("".join(rng.choice(list("IXYZ"), 2)))
    after = before.evolve(CXGate())
    qc = QuantumCircuit(2)
    qc.append(before.to_instruction(), [0, 1])
    qc.cx(0, 1)
    qc.append(after.to_instruction(), [0, 1])
    return before.to_label(), qc


variants = [variant() for _ in range(40)]
equal = sum(Operator(qc).equiv(Operator(CXGate())) for _, qc in variants)
print("equivalent to one CX:", equal, "of 40")
print("distinct Paulis before:", len({label for label, _ in variants}))
```

```text
equivalent to one CX: 40 of 40
distinct Paulis before: 15
```

<details>
<summary>Result</summary>

It was option 1: all 40 variants are equivalent to the CNOT, and they use 15
distinct Paulis before it. `Pauli.evolve` computes the Pauli to put after,
$P_R = \mathrm{CX}\,P_L\,\mathrm{CX}^\dagger$. The circuits are different, but
the operation is the same: what changes is how the gate's noise is spread.

</details>

## Turning on the options

The client-side primitives expose both options: you can turn on decoupling,
choose its sequence and ask for gate twirling with `enable_gates`. This block
needs an IBM backend and credentials, so it does not run locally:

```python no-run
from qiskit_ibm_runtime import QiskitRuntimeService
from qiskit_ibm_runtime.executor_estimator import Estimator

backend = QiskitRuntimeService().least_busy(operational=True, simulator=False)
estimator = Estimator(backend)
estimator.options.dynamical_decoupling.enable = True
estimator.options.dynamical_decoupling.sequence_type = "XpXm"
estimator.options.twirling.enable_gates = True
```

**Think.** Your circuit has long gaps in which several qubits sit idle. Which
technique would you try first?

<details>
<summary>Answer</summary>

Dynamical decoupling, which is designed to protect qubits during waits. Raising
the transpiler's optimization level can help, but it does not fill the waits
with pulses; and ZNE extrapolates expectation values measured at several noise
levels, which is a different mechanism.

</details>

**Think.** When you average the twirled circuits, what mainly changes?

<details>
<summary>Answer</summary>

The structure of the noise channel: the variants preserve the ideal operation
and reshape how the error is distributed. The ideal target, the width of the
circuit and the number of qubits do not change.

</details>

## Your turn

Three exercises. Fill the gaps of a circuit with the XX sequence and bet how
many pulses are added. Lengthen it to four X pulses and count double. Write a
twirling variant of the CNOT by computing the Pauli that goes after.

```exercise
pad-with-xx
four-pulses
twirling-variant
```

## To think about

- Both techniques add operations that, in the ideal case, do nothing. Why can
  they then change the result you measure on a QPU?
- In which circuit of your Ising project do you think dynamical decoupling would
  make things worse? How would you check?

## Summary

- Dynamical decoupling inserts pulse sequences in idle intervals; in the ideal
  case the pulses equal the identity.
- It helps mostly when there are waits; in a dense circuit it may not help.
- Twirling uses pairs of Paulis to preserve the ideal operation and randomize
  how the noise shows up.
- Both options add resources: more `randomizations` and more shots can raise the
  cost. Compare their effect on your circuit.

To go further on your own:

- Review the options of
  [Estimator](https://quantum.cloud.ibm.com/docs/en/guides/estimator-noise-management)
  and
  [Sampler](https://quantum.cloud.ibm.com/docs/en/guides/sampler-noise-management)
  for the backend you plan to use.
