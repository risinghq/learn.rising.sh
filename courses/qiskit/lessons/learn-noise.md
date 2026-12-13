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

$$\Lambda(\rho) = \exp\!\left(\sum_j r_j\,(P_j\,\rho\,P_j - \rho)\right)$$

| Symbol    | Meaning                           |
| --------- | --------------------------------- |
| $P_j$     | Pauli generator                   |
| $r_j$     | learned rate                      |
| $\Lambda$ | approximate channel for the layer |

It is learned per layer of two-qubit gates that the circuit will actually run,
after transpiling it to the device's instruction set. A higher rate means that
term weighs more in the fitted model. It is an approximate description of the
noise at one calibration: it does not measure every possible physical effect and
it does not stay fixed forever.

### Place a bet before measuring the layer

How do you learn a rate? By repeating the layer and watching how an expectation
value decays. Here the layer is two CNOTs in a row, which without noise would be
the identity, with a 3% depolarizing error on each. We start from $|00\rangle$
and measure $\langle ZZ\rangle$ after 1, 2, 4 and 8 layers. How does the value
drop?

1. It drops by the same amount each layer (a line).
2. It is multiplied by the same factor each layer (an exponential).
3. It hardly changes.
4. It oscillates up and down.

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

<details>
<summary>Result</summary>

It was option 2: the ratio between consecutive layers is constant, 0.9409, which
is $(1-0.03)^2$: each layer multiplies the value by the same Pauli fidelity. It
is an exponential, $\langle ZZ\rangle(d) = f^d$. That is why you fit a line to
the logarithm: the slope gives the fidelity, and the fidelity gives the model's
rate, $f = e^{-2r}$.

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

<details>
<summary>Answer</summary>

A list of annotated boxes with ISA instructions: V3 works with twirled `BoxOp`
instructions and gates from the device's instruction set. The abstract circuit
or a Pauli string is not its input.

</details>

**Think.** Does noise learning reduce the error directly?

<details>
<summary>Answer</summary>

No: it hands a model to another technique. Learning characterizes the noise; PEA
or PEC use that model to mitigate.

</details>

## Your turn

Three exercises. Build a Pauli-Lindblad model and compute what it costs to
invert it (`model.inverse().gamma()`). Amplify it by multiplying its rates by 3,
as PEA does. Learn a fidelity by measuring how an expectation value decays with
depth.

```exercise
layer-inversion-cost
amplify-noise
learn-layer-fidelity
```

## To think about

- In the exercise a single term reproduced the fidelity of $ZZ$. What other
  measurements would you need to tell apart the many terms of the real noise of
  a layer?
- How often do you think you would have to learn the model again if you run your
  Ising chain over several days? What would change it?

## Summary

- `NoiseLearner` fits a Pauli-Lindblad model per layer of two-qubit gates.
- `NoiseLearnerV3` takes annotated boxes with ISA gates and fits with `Executor`
  and the client-side `Estimator`.
- On the client, learning runs as a separate job and its result is assigned to
  `layer_noise_model`.
- The model characterizes the noise; PEA or PEC use it to mitigate.

To go further on your own:

- Transpile a short circuit to the backend and compare how many distinct layers
  `Estimator.find_unique_layers` finds.
- Original guides:
  [noise-learning](https://quantum.cloud.ibm.com/docs/en/guides/noise-learning),
  [migrate-to-noise-learner-v3](https://quantum.cloud.ibm.com/docs/en/guides/migrate-to-noise-learner-v3).
