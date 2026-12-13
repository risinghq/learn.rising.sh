# Mitigation: TREX, ZNE, PEA, PEC and PNA

Mitigation does not remove the noise of the device: it runs related circuits and
combines their results to estimate an expectation value closer to the ideal one.
The service's tools focus on expectation values of observables, such as the
energy of a state; correcting a full distribution of samples needs other methods
and another quality criterion.

You need the overview lesson: what separates suppressing from mitigating.

## TREX corrects readout bias

TREX stands for twirled readout error extinction. To estimate a Pauli
expectation value, it interleaves a randomization of the measurement that
diagonalizes the readout error.

The service learns scale factors with calibration circuits and uses them to
reduce the bias:

$$\text{calibration measurements} \to \text{scale factors} \to \text{corrected expectation value}$$

The calibration is an extra run: mitigation improves the estimator if the model
still describes the device well, but it uses time and shots.

## ZNE extrapolates to zero noise

Zero-noise extrapolation runs the circuit at several noise levels. In the
service, one way to amplify the noise is **digital folding**: replace a
two-qubit gate $U$ with the sequence $U\,U^\dagger\,U$, which has the same ideal
operation and more physical gates.

You measure expectation values at noise factors, for example 1, 3 and 5, fit a
curve and estimate where the result would be at factor 0. That curve depends on
a few noisy points: the fit can be biased and does not guarantee recovering the
exact value.

### Place a bet before extrapolating

A concrete case: a four-qubit GHZ state, with a 2% depolarizing error on each
CNOT, and the observable $Z_0 Z_3$, whose ideal value is 1. We measure with
noise factors 1, 3 and 5 and the value drops:

| Noise factor | Measured $\langle Z_0 Z_3 \rangle$ |
| ------------ | ---------------------------------- |
| 1            | 0.9412                             |
| 3            | 0.8337                             |
| 5            | 0.7386                             |
| 0            | ?                                  |

The line through those points: what value does it give at factor 0?

1. Exactly 1.0000.
2. Close to 0.99: it falls short.
3. More than 1.05: it overshoots.
4. 0.94: the same as without extrapolating.

```python
import numpy as np

factors = [1, 3, 5]
values = [0.9412, 0.8337, 0.7386]

line = np.polyfit(factors, values, 1)[1]
exponential = np.exp(np.polyfit(factors, np.log(values), 1)[1])
print(f"line: {line:.4f}")
print(f"exponential: {exponential:.4f}")
```

```text
line: 0.9898
exponential: 1.0000
```

<details>
<summary>Result</summary>

It was option 2: the line gives 0.9898, better than the unmitigated 0.94 but
short of 1. With depolarizing noise each gate multiplies the value by a fixed
factor, so the points follow an exponential, $E(c) = E_0\,e^{-\gamma c}$. And an
exponential is a line in the logarithm: we fit `np.log` of the values and undo
it with `np.exp`. It comes out exactly 1 because this noise is exactly
depolarizing; on a real QPU the curve is only an approximation. That is why you
should choose the extrapolation model with care.

</details>

## PEA learns before amplifying

PEA improves the amplification stage of ZNE in three steps:

1. **Learn** a twirled noise model for the circuit's two-qubit gate layers.
2. **Amplify** the noise probabilistically using that model, instead of relying
   only on folding gates.
3. **Extrapolate** the expectation values to zero noise, like ZNE.

In the client-side `Estimator`, explicit noise learning is a separate job; in
the old primitive, the service could manage it internally.

## PEC cancels bias at a higher cost

Probabilistic error cancellation expresses the ideal operation as a combination
of noisy circuits that can be run. The service samples those circuits with
positive and negative weights and combines their results.

The estimate can be unbiased on average, but the sampling cost grows quickly
with the size of the weights; for deep circuits it can become prohibitive. That
is why PEC needs a noise model of the layers, and limiting the overhead can
leave more uncertainty than you asked for.

A worked example. A one-qubit depolarizing channel multiplies each Pauli by
$1-\lambda$ and leaves $I$ unchanged. To invert it, PEC writes the inverse as a
combination of inserting $I$ with weight $a$ or a Pauli with weight $b$:

$$a + 3b = 1, \qquad a - b = \frac{1}{1-\lambda}$$

One weight comes out negative: that is why you have to sample circuits. With
$\lambda = 0.05$, the overhead per gate $\gamma = |a| + 3|b|$ is already 1.0789,
and it grows multiplicatively with each gate.

## PNA lives in the addons

The official overview also includes PNA, propagated noise absorption. It is an
_addons_ technique: it learns noise channels and absorbs their inverses into the
observable through Pauli propagation.

| In the service         | In the addons ecosystem            |
| ---------------------- | ---------------------------------- |
| TREX, ZNE, PEA and PEC | PNA and custom workflows           |
| `Estimator` options    | explicit control of data and steps |

The idea for choosing is gradual: first try the managed options; move to an
addon workflow when you need to control explicitly how the noise is learned or
propagated.

**Think.** You want an estimate that is unbiased on average, even if it needs
many more shots. Which technique matches that description?

<details>
<summary>Answer</summary>

PEC: it aims for an unbiased estimate, with a sampling overhead that can be
large. TREX focuses on readout bias and twirling only changes the structure of
the noise.

</details>

**Think.** In ZNE, is noise factor 0 measured directly on the QPU?

<details>
<summary>Answer</summary>

No: there is no physical run without noise. Factor 0 is estimated by
extrapolating from results measured at several noise factors.

</details>

## Your turn

Three exercises. Do ZNE with a line on the GHZ and bet whether it reaches the
ideal value. Fix the fit so that it is an exponential. Write the PEC weights for
one qubit, with a negative weight.

```exercise
linear-zne
exponential-zne
pec-weights
```

## To think about

- The exponential gave exactly 1 in the exercise. Why does that guarantee
  nothing on a real QPU?
- PEC has no bias but its cost grows very fast with depth; ZNE is cheap but
  biased. For your Ising chain with many Trotter steps, which would you try
  first?

## Summary

- TREX reduces readout bias; ZNE extrapolates expectation values to factor zero.
- PEA learns the noise before amplifying it; PEC uses a quasi-probabilistic mix
  and can be unbiased, with a cost that grows fast with depth.
- PNA absorbs learned noise into the observable through Pauli propagation and
  belongs to addon workflows.
- Mitigation helps estimate expectation values, but its benefit and its cost
  depend on the circuit.

To go further on your own:

- Compare the cost of noise factors `[1, 3, 5]` with that of a single circuit
  and decide what overhead your problem tolerates.
- Original guide:
  [error-mitigation-and-suppression-techniques](https://quantum.cloud.ibm.com/docs/en/guides/error-mitigation-and-suppression-techniques).
