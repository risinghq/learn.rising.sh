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

$$
"calibration measurements" -> "scale factors" -> "corrected expectation value"
$$

The calibration is an extra run: mitigation improves the estimator if the model
still describes the device well, but it uses time and shots.

### Why the twirl comes first

Readout error is not symmetric. A 1 decays toward 0 while it is being measured,
so it is read wrong more often than a 0. The example below reads a 0 wrong 2% of
the time and a 1 wrong 8% of the time. It measures $chevron.l Z Z chevron.r$ on
a Bell pair, whose ideal value is 1.

The naive fix prepares 00, measures it and divides by what it reads. TREX first
twirls: it puts an $X$ before some measurements and flips those bits back in
software. Over the four patterns every outcome is flipped equally often, so the
error becomes one scale factor that no longer depends on the state.

```python
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError

noise = NoiseModel()
noise.add_all_qubit_readout_error(ReadoutError([[0.98, 0.02], [0.08, 0.92]]))
sim = AerSimulator(noise_model=noise, seed_simulator=3)
SHOTS = 20000


def zz(qc):
    counts = sim.run(qc, shots=SHOTS).result().get_counts()
    return sum((-1) ** k.count("1") * n for k, n in counts.items()) / SHOTS


def circuit(bell, flip):
    qc = QuantumCircuit(2)
    if bell:
        qc.h(0)
        qc.cx(0, 1)
    if flip:
        qc.x(flip)
    qc.measure_all()
    return qc


def twirled(bell):
    flips = ([], [0], [1], [0, 1])
    return sum((-1) ** len(f) * zz(circuit(bell, f)) for f in flips) / 4


raw, calib = zz(circuit(True, [])), zz(circuit(False, []))
t, c = twirled(True), twirled(False)
print(f"raw: {raw:.3f}  naive: {raw / calib:.3f}")
print(f"twirled: {t:.3f}  calibration: {c:.3f}  corrected: {t / c:.3f}")
```

```text
raw: 0.815  naive: 0.885
twirled: 0.811  calibration: 0.811  corrected: 1.001
```

The naive fix stops at 0.885. Its calibration measured only 00, which is read
better than the 11 half of the Bell pair. After the twirl, the Bell pair and 00
both shrink by the same 0.811. That is $0.9^2$: each qubit's mean flip rate is
$(0.02 + 0.08) \/ 2 = 0.05$, and a flip rate $p$ scales $Z$ by $1 - 2 p$.
Dividing by that factor recovers 1.001.

## ZNE extrapolates to zero noise

Zero-noise extrapolation runs the circuit at several noise levels. In the
service, one way to amplify the noise is **digital folding**: replace a
two-qubit gate $U$ with the sequence $U thin U^(dagger) thin U$, which has the
same ideal operation and more physical gates.

You measure expectation values at noise factors, for example 1, 3 and 5, fit a
curve and estimate where the result would be at factor 0. That curve depends on
a few noisy points: the fit can be biased and does not guarantee recovering the
exact value.

### Place a bet before extrapolating

A concrete case: a four-qubit GHZ state, with a 2% depolarizing error on each
CNOT, and the observable $Z_0 Z_3$, whose ideal value is 1. We measure with
noise factors 1, 3 and 5 and the value drops:

| Noise factor | Measured $chevron.l Z_0 Z_3 chevron.r$ |
| ------------ | -------------------------------------- |
| 1            | 0.9412                                 |
| 3            | 0.8337                                 |
| 5            | 0.7386                                 |
| 0            | ?                                      |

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
factor, so the points follow an exponential, $E ( c ) = E_0 thin e^(- gamma c)$.
And an exponential is a line in the logarithm: we fit `np.log` of the values and
undo it with `np.exp`. It comes out exactly 1 because this noise is exactly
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

A worked example. A one-qubit depolarizing channel multiplies each Pauli by $1 -
lambda$ and leaves $I$ unchanged. To invert it, PEC writes the inverse as a
combination of inserting $I$ with weight $a$ or a Pauli with weight $b$:

$$
a + 3 b = 1 , wide a - b = 1/(1 - lambda)
$$

One weight comes out negative: that is why you have to sample circuits. With
$lambda = 0.05$, the overhead per gate $gamma = | a | + 3 | b |$ is already
1.0789, and it grows multiplicatively with each gate.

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

<details data-kind="written" data-id="unbiased-technique">
<summary>Answer</summary>

PEC: it aims for an unbiased estimate, with a sampling overhead that can be
large. TREX focuses on readout bias and twirling only changes the structure of
the noise.

- Names PEC.
- Says it aims for an unbiased estimate at the cost of a large sampling
  overhead.
- Says TREX targets readout bias and twirling only reshapes the noise.

</details>

**Think.** In ZNE, is noise factor 0 measured directly on the QPU?

<details data-kind="written" data-id="zero-noise-factor">
<summary>Answer</summary>

No: there is no physical run without noise. Factor 0 is estimated by
extrapolating from results measured at several noise factors.

- Answers no.
- Says no physical run is free of noise.
- Says factor 0 is extrapolated from several measured noise factors.

</details>

## What goes wrong

**ZNE trades bias for shot noise.** A polynomial fit is linear in the measured
values, so the value at factor 0 is a weighted sum $sum_i w_i E_i$. If each
point carries shot noise $sigma$, the estimate carries $sigma sqrt(sum_i
w_i^2)$. The weights are large and of both signs, because the fit reaches
outside the measured range:

| Factors | Fit       | Weights              | Noise gain |
| ------- | --------- | -------------------- | ---------- |
| 1, 3, 5 | line      | 1.083, 0.333, −0.417 | 1.21       |
| 1, 3, 5 | quadratic | 1.875, −1.250, 0.375 | 2.28       |
| 1, 2, 3 | quadratic | 3, −3, 1             | 4.36       |
| 1, 5, 9 | quadratic | 1.406, −0.563, 0.156 | 1.52       |

A gain of 2.28 means $2.28^2 approx 5.2$ times the shots per point for the same
error bar as one unmitigated run. Packing the factors close together makes it
worse. Spreading them out lowers the gain, but the far points sit on more of the
curve, and the fit has to follow that curve further.

**The model can be wrong in kind.** An exponential assumes the value decays
toward 0. Amplitude damping pulls every qubit toward 0, which pulls $chevron.l Z
chevron.r$ toward +1. Prepare a qubit in 1, whose ideal $chevron.l Z chevron.r$
is −1. Let each gate damp it by 2%, with 10 gates per noise factor. The measured
values then cross zero:

```python
damped = [-0.6341, -0.0910, 0.2717]
line = np.polyfit(factors, damped, 1)[1]
quadratic = np.polyfit(factors, damped, 2)[2]
print(f"line: {line:.4f}  quadratic: {quadratic:.4f}")
```

```text
line: -0.8305  quadratic: -0.9733
```

The exponential cannot even be fitted, because the logarithm of a negative value
is undefined. The polynomials still run, and the quadratic gets close. On a real
QPU, damping and depolarizing noise mix, and nothing tells you which model the
curve follows.

**PEC's cost compounds per gate.** With $lambda = 0.05$ each gate costs $gamma =
1.0789$, and the shots needed for a fixed error bar grow as $gamma^(2 n)$ for
$n$ gates:

| Gates | $gamma^n$ | Shot overhead $gamma^(2 n)$ |
| ----- | --------- | --------------------------- |
| 10    | 2.14      | 4.6                         |
| 50    | 44.7      | 2,000                       |
| 100   | 1,995     | 4 million                   |

Fifty noisy gates is a short circuit, and it already needs two thousand times
the shots. This is why the service caps PEC's overhead. Under the cap it cancels
only part of the noise, and the rest stays in the estimate as bias.

```exercise
linear-zne
exponential-zne
pec-weights
zne-variance
```

## To think about

- The exponential gave exactly 1 in the exercise. Why does that guarantee
  nothing on a real QPU?
- PEC has no bias but its cost grows very fast with depth; ZNE is cheap but
  biased. For your Ising chain with many Trotter steps, which would you try
  first?
- The quadratic fit through 1, 3 and 5 needs about five times the shots of the
  line. When is its smaller bias worth that?

## Summary

- TREX twirls the readout so its error becomes one scale factor, then divides it
  out. Without the twirl, one calibration state cannot fix asymmetric errors.
- ZNE extrapolates expectation values to factor zero. Its weights multiply the
  shot noise, and an exponential fit assumes decay toward 0.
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
