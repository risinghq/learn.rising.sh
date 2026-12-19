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

$$
"gate" thick -> thick "wait" thick -> thick underbrace(X dot X, = thin bb(1)) thick -> thick "gate"
$$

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

$$
P_L thin G thin P_R = G
$$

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
$P_R = "CX" thin P_L thin "CX"^(dagger)$. The circuits are different, but the
operation is the same: what changes is how the gate's noise is spread.

</details>

### What twirling buys

Say every CNOT over-rotates its target by 0.1 rad: a coherent error, the same
every time. After 20 CNOTs, starting from `00`, how often do you measure
anything else? Make a guess for the plain circuit and for the twirled average
before you run the block.

```python
from qiskit.quantum_info import Statevector

EPS = 0.1
rng = np.random.default_rng(5)


def noisy_cx(qc, twirl):
    before = Pauli("".join(rng.choice(list("IXYZ"), 2))) if twirl else Pauli("II")
    qc.append(before.to_instruction(), [0, 1])
    qc.cx(0, 1)
    qc.rx(EPS, 1)
    qc.append(before.evolve(CXGate()).to_instruction(), [0, 1])


def error(m, twirl):
    qc = QuantumCircuit(2)
    for _ in range(m):
        noisy_cx(qc, twirl)
    return 1 - Statevector(qc).probabilities()[0]


for m in (1, 5, 10, 20, 30):
    twirled = np.mean([error(m, True) for _ in range(400)])
    print(f"{m:>2} gates: coherent {error(m, False):.3f}, twirled {twirled:.3f}")
```

```text
 1 gates: coherent 0.002, twirled 0.002
 5 gates: coherent 0.061, twirled 0.013
10 gates: coherent 0.230, twirled 0.023
20 gates: coherent 0.708, twirled 0.047
30 gates: coherent 0.995, twirled 0.066
```

After one gate the two agree. After 20 the plain circuit fails 71% of the time
and the twirled average fails 5%. The over-rotations of the plain circuit line
up, so their angles add: after $m$ gates the target has turned by $m epsilon$,
and the error is

$$
sin^2 (m epsilon \/ 2) approx (m epsilon)^2 \/ 4
$$

which grows with $m^2$. The random Paulis flip the sign of the rotation from one
gate to the next, so the angles no longer add. Averaged over variants, each gate
acts as a bit flip with probability $p = sin^2(epsilon \/ 2) = 0.0025$, and
probabilities add:

$$
"error" = inline(1/2) (1 - (1 - 2 p)^m) approx m p
$$

which grows with $m$. For $m = 20$ that gives 0.048, which matches the twirled
column within its sampling noise. Twirling does not remove the error of a single
gate; it stops errors from adding coherently across gates. Move the slider to
see how the gap opens with the size of the over-rotation.

```figure
twirl-accumulation
```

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

<details data-kind="written" data-id="idle-gaps">
<summary>Answer</summary>

Dynamical decoupling, which is designed to protect qubits during waits. Raising
the transpiler's optimization level can help, but it does not fill the waits
with pulses; and ZNE extrapolates expectation values measured at several noise
levels, which is a different mechanism.

- Picks dynamical decoupling.
- Says it protects qubits during waits with pulses.
- Says a higher optimization level does not fill the waits.
- Says ZNE extrapolates over noise levels, which is a different mechanism.

</details>

**Think.** When you average the twirled circuits, what mainly changes?

<details data-kind="written" data-id="twirl-average">
<summary>Answer</summary>

The structure of the noise channel: the variants preserve the ideal operation
and reshape how the error is distributed. The ideal target, the width of the
circuit and the number of qubits do not change.

- Says the structure of the noise channel changes.
- Says each variant keeps the ideal operation.
- Notes that the ideal target, the width and the qubit count stay the same.

</details>

## What goes wrong

**Decoupling tested on a simulator.** Aer builds its noise model from the
backend's T1, T2 and gate errors. Its relaxation is Markovian: each moment of
waiting adds independent damping, with no slow phase drift for an echo to undo.
So the X pulses refocus nothing and only add their own error. Here qubit 1 idles
next to a Bell pair while qubit 0 runs blocks of four `sx` gates:

```python
from qiskit_aer import AerSimulator

noisy = AerSimulator.from_backend(fake, seed_simulator=11)


def idle_bell(waits):
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    for _ in range(4 * waits):
        qc.sx(0)
    qc.measure_all()
    return transpile(qc, fake, optimization_level=0, initial_layout=[0, 1], seed_transpiler=1)


def wrong(qc):
    counts = noisy.run(qc, shots=20000).result().get_counts()
    return (counts.get("01", 0) + counts.get("10", 0)) / 20000


for waits in (0, 20):
    isa = idle_bell(waits)
    print(f"{waits:>2} waits: plain {wrong(isa):.1%}, with XX {wrong(pm.run(isa)):.1%}")
```

```text
 0 waits: plain 6.3%, with XX 6.3%
20 waits: plain 7.5%, with XX 8.5%
```

With 20 waits the pulses cost a full point, about 3.5 standard errors at 20,000
shots. On a real device the drift that decoupling cancels does exist, so the
same circuit can come out the other way. Judge decoupling on hardware, not on a
simulator.

**Twirling noise that is already Pauli.** A depolarizing or bit-flip channel
looks the same after you conjugate it by any Pauli. Twirling it changes nothing:
you pay for the variants and get the same error. Twirling earns its cost on
coherent errors, such as the over-rotation above.

**Too few randomizations.** The twirled column above averages 400 variants. A
single variant at 20 gates can land anywhere from 0% to 51% error, with a
standard deviation of 0.064 around the mean of 0.047. The spread of the average
falls as one over the square root of the number of variants:

| Variants averaged | Spread of the average |
| ----------------- | --------------------- |
| 1                 | 0.064                 |
| 4                 | 0.030                 |
| 16                | 0.015                 |
| 64                | 0.0065                |

With a handful of randomizations the result depends on which Paulis you drew.
The `randomizations` option sets this number, and each variant is a circuit you
pay to run.

```exercise
pad-with-xx
four-pulses
twirling-variant
pauli-twirl
```

## To think about

- Both techniques add operations that, in the ideal case, do nothing. Why can
  they then change the result you measure on a QPU?
- In which circuit of your Ising project do you think dynamical decoupling would
  make things worse? How would you check?
- At 0.1 rad per gate, twirling cut the error after 20 CNOTs from 71% to 5%. At
  0.01 rad, what are the two errors? Is twirling worth its variants there?
- The `pauli-twirl` exercise turns a coherent error into its Pauli channel. What
  channel does a Hadamard applied by mistake become, and why can no later Pauli
  correct it?

## Summary

- Dynamical decoupling inserts pulse sequences in idle intervals; in the ideal
  case the pulses equal the identity.
- It helps mostly when there are waits; in a dense circuit it may not help.
- Twirling uses pairs of Paulis to preserve the ideal operation and randomize
  how the noise shows up.
- A coherent error adds angles, so it grows with $m^2$; twirled, it adds
  probabilities and grows with $m$. At 0.1 rad and 20 CNOTs that is 71% against
  5%.
- Aer cannot show decoupling helping: its relaxation has no drift to echo away,
  and the pulses cost a point at 20 waits. Twirling does nothing to noise that
  is already Pauli, and its average needs enough variants: one variant spreads
  by 0.064, 64 by 0.0065.
- Both options add resources: more `randomizations` and more shots can raise the
  cost. Compare their effect on your circuit.

To go further on your own:

- Review the options of
  [Estimator](https://quantum.cloud.ibm.com/docs/en/guides/estimator-noise-management)
  and
  [Sampler](https://quantum.cloud.ibm.com/docs/en/guides/sampler-noise-management)
  for the backend you plan to use.
