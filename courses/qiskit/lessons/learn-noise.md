# Learning the noise

To use PEA or PEC it is not enough to know that noise exists: you need to
estimate how it affects the gates of the circuit. `NoiseLearner` runs
characterization experiments and fits a Pauli-Lindblad noise model for the
relevant layers. Learning the model does not correct the result by itself: it is
an auxiliary measurement that another technique uses afterwards.

You need to know what a layer and a noise channel are, from the previous
lessons.

## One channel for each layer

The Pauli-Lindblad model describes errors with Pauli generators and their rates:

$$
Lambda ( rho ) = exp lr((sum_j r_j thin ( P_j thin rho thin P_j - rho )))
$$

| Symbol   | Meaning                           |
| -------- | --------------------------------- |
| $P_j$    | Pauli generator                   |
| $r_j$    | learned rate                      |
| $Lambda$ | approximate channel for the layer |

It is learned per layer of two-qubit gates that the circuit will actually run,
after transpiling it to the device's instruction set. A higher rate means that
term weighs more in the fitted model. It is an approximate description of the
noise at one calibration: it does not measure every possible physical effect and
it does not stay fixed forever.

### Place a bet before measuring the layer

How do you learn a rate? By repeating the layer and watching how an expectation
value decays. Here the layer is two CNOTs in a row, which without noise would be
the identity, with a 3% depolarizing error on each. We start from 00 and measure
$chevron.l Z Z chevron.r$ after 1, 2, 4 and 8 layers. How does the value drop?

1. It drops by the same amount each layer (a line).
2. It is multiplied by the same factor each layer (an exponential).
3. It hardly changes.
4. It oscillates up and down.

<details data-answer="2">
<summary>Result</summary>

Option 2: each layer multiplies the value by the same number, 0.9409, which is
called the Pauli fidelity. It is an exponential, $chevron.l Z Z chevron.r ( d
) = f^d$.

</details>

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import DensityMatrix, SparsePauliOp
from qiskit_aer.noise import depolarizing_error

channel = depolarizing_error(0.03, 2).to_quantumchannel()
cx = QuantumCircuit(2)
cx.cx(0, 1)


def zz_after(d):
    rho = DensityMatrix.from_label("00")
    for _ in range(2 * d):
        rho = rho.evolve(cx).evolve(channel)
    return float(rho.expectation_value(SparsePauliOp("ZZ")).real)


for d in (1, 2, 4, 8):
    print(d, round(zz_after(d), 4))
print("ratio 2 layers / 1 layer:", round(zz_after(2) / zz_after(1), 4))
```

```text
1 0.9409
2 0.8853
4 0.7837
8 0.6143
ratio 2 layers / 1 layer: 0.9409
```

The ratio between consecutive layers is $( 1 - 0.03 )^2$. That is why you fit a
line to the logarithm: the slope gives the fidelity, and the fidelity gives the
model's rate, $f = e^(- 2 r)$.

### Which depths to measure

A learning job has a limited number of shots, and you choose the depths that
share them. The next block repeats the experiment 2000 times with 16384 shots in
total and a readout that keeps 94% of the signal. It prints the mean and the
spread of the fitted fidelity:

```python
import numpy as np

rng = np.random.default_rng(7)


def fitted(depths, shots=16384, readout=0.94, repeats=2000):
    """The fidelity fitted in each of many repeats of the experiment."""
    each = shots // len(depths)
    value = readout * zz_after(1) ** np.array(depths)
    ones = rng.binomial(each, (1 + value) / 2, size=(repeats, len(depths)))
    slopes = np.polyfit(depths, np.log(2 * ones / each - 1).T, 1)[0]
    return np.exp(slopes)


for depths in ((1, 2), (1, 2, 4, 8), (1, 16), (1, 48)):
    f = fitted(depths)
    print(f"{depths}: {f.mean():.4f} ± {f.std():.4f}")
```

```text
(1, 2): 0.9407 ± 0.0088
(1, 2, 4, 8): 0.9409 ± 0.0033
(1, 16): 0.9409 ± 0.0019
(1, 48): 0.9405 ± 0.0045
```

Depths 1 and 2 are too close: the noise of the shots hides the small drop
between them. At depth 48 almost no signal is left to measure. The best long
depth is near $-1 \/ ln(f)$, where the signal has dropped to about a third. Here
that is 16 layers. With depths 1 and 2 you would need about 20 times more shots
for the same precision.

Two depths are enough only if the decay really is an exponential. A third one in
the middle costs some precision and lets you check it.

### One fidelity does not name the error

The fidelity of one Pauli mixes every error term that anticommutes with it. Two
different errors can give the same number:

```python
from qiskit.quantum_info import PauliLindbladMap, QubitSparsePauli

for term in ("XI", "IX"):
    model = PauliLindbladMap.from_list([(term, 0.0305)])
    seen = {p: model.pauli_fidelity(QubitSparsePauli.from_label(p)) for p in ("ZZ", "ZI", "IZ")}
    print(term, {p: round(float(f), 4) for p, f in seen.items()})
```

```text
XI {'ZZ': 0.9408, 'ZI': 0.9408, 'IZ': 1.0}
IX {'ZZ': 0.9408, 'ZI': 1.0, 'IZ': 0.9408}
```

$Z Z$ cannot tell you which qubit fails. $Z I$ and $I Z$ can. Each measured
Pauli gives one equation, and the rates are the unknowns:

$$
-ln(f_P) / 2 = sum_(j "that anticommutes with" P) r_j
$$

Two qubits have 15 error terms, so the full model needs the fidelities of 15
Paulis. A learning job therefore prepares and measures in several bases.

**Think.** You can afford one more depth or one more Pauli. Which do you add if
you suspect that the decay is not an exponential? And if you suspect that one
qubit is much worse than the other?

<details data-kind="written" data-id="depth-or-pauli">
<summary>Answer</summary>

For the first, a depth: an exponential goes through any two points, so only a
third one can show that it does not fit. For the second, a Pauli such as $Z I$,
which sees the errors of one qubit and not those of the other. More depths of $Z
Z$ would only give the same mixture with more precision.

- Adds a depth to test the shape of the decay.
- Adds a Pauli that acts on one qubit to compare the qubits.

</details>

## From `NoiseLearner` to `NoiseLearnerV3`

| Class            | Input                        |
| ---------------- | ---------------------------- |
| `NoiseLearner`   | circuits or PUBs             |
| `NoiseLearnerV3` | twirled boxes with ISA gates |

The earlier version takes circuits or PUBs and applies its own way of finding
layers. `NoiseLearnerV3` takes annotated boxes that already represent ISA
instructions and lets you decide which layers to characterize. With the
client-side `Estimator` you can get those layers with `find_unique_layers`; with
`Executor`, boxes are generated with Samplomatic and unique instructions are
searched for.

V3 is the option for the directed execution model and the client-side
primitives; do not mix the two input formats.

## The flow with `Estimator`

With the client-side `Estimator`, you first transpile and prepare the PUB;
`find_unique_layers` extracts the annotated layers to learn. `NoiseLearnerV3`
runs a separate learning job, and when you receive the Pauli-Lindblad maps you
associate them with those layers in `layer_noise_model`. Then you run the
mitigation. This example submits jobs to a real backend and requires
credentials:

```python no-run
from qiskit_ibm_runtime import NoiseLearnerV3
from qiskit_ibm_runtime.executor_estimator import Estimator

estimator = Estimator(backend)
estimator.options.resilience.pec_mitigation = True
layers = estimator.find_unique_layers(pubs)

learner_job = NoiseLearnerV3(backend).run(layers)
learner_result = learner_job.result()
maps = learner_result.to_pauli_lindblad_maps()
estimator.options.resilience.layer_noise_model = zip(layers, maps)
result = estimator.run(pubs).result()
```

## What it means and what it does not

The model learns the noise of the instructions and layers you gave it. It is
useful for comparing options and for feeding a mitigation that uses that model.

It is not a perfect copy of the QPU or a guarantee about future runs. If the
backend, the circuit or the calibration changes, the model may stop describing
the current situation: learn again when what matters changes.

**Think.** You have already transpiled your circuit and want to characterize
layers for the client-side `Estimator`. What do you pass to
`NoiseLearnerV3.run()`?

<details data-kind="written" data-id="learner-input">
<summary>Answer</summary>

A list of annotated boxes with ISA instructions: V3 works with twirled `BoxOp`
instructions and gates from the device's instruction set. The abstract circuit
or a Pauli string is not its input.

- Says it takes a list of annotated boxes.
- Says the boxes hold ISA instructions, from the device's instruction set.
- Rules out the abstract circuit and a Pauli string as input.

</details>

**Think.** Does noise learning reduce the error directly?

<details data-kind="written" data-id="learning-not-mitigation">
<summary>Answer</summary>

No: it hands a model to another technique. Learning characterizes the noise; PEA
or PEC use that model to mitigate.

- Answers no.
- Says learning only characterizes the noise.
- Names PEA or PEC as the techniques that use the model to mitigate.

</details>

## What goes wrong

**You measure a single depth.** With one layer and the 94% readout, the signal
is $0.94 times 0.9409 = 0.8844$. Read as a fidelity, that says the layer is
about twice as noisy as it is. The readout error multiplies every depth by the
same amount, so it changes the height of the line and not its slope. Fit several
depths.

**The model is old.** The mitigation divides by the learned fidelity once per
layer, so a small error in it grows with the circuit. Suppose the layer improves
and you still use a fidelity that is 0.002 too low:

```python
f = zz_after(1)
for layers in (10, 30, 50):
    print(layers, f"{(f / (f - 0.002)) ** layers - 1:.1%}")
```

```text
10 2.2%
30 6.6%
50 11.2%
```

The error bar does not show this error. Learn close in time to the run that uses
the model, and more carefully for a deeper circuit.

**You repeat pairs of CNOTs and expect all 15 rates.** A CNOT turns one Pauli
into another: $I X$ becomes $X X$. Over a pair of CNOTs with nothing in between,
the decay gives the product of both fidelities and never each one alone. Only 9
independent numbers of the 15 can be learned that way. Something else has to
decide how each product splits, so trust the products more than the single
rates.

```exercise
layer-inversion-cost
amplify-noise
learn-layer-fidelity
rates-from-fidelities
```

## Summary

- `NoiseLearner` fits a Pauli-Lindblad model per layer of two-qubit gates.
- `NoiseLearnerV3` takes annotated boxes with ISA gates and fits with `Executor`
  and the client-side `Estimator`.
- On the client, learning runs as a separate job and its result is assigned to
  `layer_noise_model`.
- Fit several depths, the longest near $-1 \/ ln(f)$, so that readout error does
  not enter the fidelity.
- One fidelity mixes several rates: you need at least as many Paulis as terms.
- The model characterizes the noise; PEA or PEC use it to mitigate.

To go further on your own:

- Transpile a short circuit to the backend and compare how many distinct layers
  `Estimator.find_unique_layers` finds.
- Original guides:
  [noise-learning](https://quantum.cloud.ibm.com/docs/en/guides/noise-learning),
  [migrate-to-noise-learner-v3](https://quantum.cloud.ibm.com/docs/en/guides/migrate-to-noise-learner-v3).
