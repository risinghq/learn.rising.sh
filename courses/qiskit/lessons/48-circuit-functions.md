# Circuit functions

Circuit functions replace the primitives: they take PUBs and handle transpiling,
suppressing and mitigating. There are four in the catalog. You will compare
them, measure what asking for precision costs and choose which one fits each
circuit.

You need to remember what a PUB is, `Estimator`, `Sampler` and the mitigation
from the previous unit.

## Four circuit functions

| Function               | Provider         | Best for                                           |
| ---------------------- | ---------------- | -------------------------------------------------- |
| TEM                    | Algorithmiq      | low-weight observables, circuits without loops     |
| QESEM                  | Qedma            | fractional gates, high-weight observables, no bias |
| Performance Management | Q-CTRL           | parametric or deep circuits, many runs             |
| Orbit                  | Quantum Elements | idle times, dynamic circuits, error correction     |

## TEM, from Algorithmiq

TEM, tensor-network error mitigation, mitigates the noise entirely in classical
postprocessing. It measures the circuit with an informationally complete
measurement and builds a tensor network that represents the inverse of the
global noise channel.

- Measurement overhead that is optimal according to the theoretical bounds.
- Adds no extra circuits to the QPU.
- Many observables from the same data.
- Readout mitigation included.

You call it with PUBs, the backend and options such as the precision you want:

```python no-run
tem = catalog.load("algorithmiq/tem")
pub = (qc, [SparsePauliOp("IYX")])
job = tem.run(pubs=[pub], backend_name="ibm_marrakesh", options={"default_precision": 0.02})
```

## QESEM, from Qedma

QESEM produces unbiased estimates, with theoretical guarantees, up to the
precision you ask for. To do that it characterizes the device for your circuit,
transpiles taking the noise into account and applies suppression and mitigation.

### Before QESEM, bet

QESEM lets you choose the precision: the maximum error of your estimate. With an
error of $0.02$ the job takes ten minutes of QPU time. If you ask for half the
error, $0.01$, how long does it take?

| Requested error | QPU time |
| --------------- | -------- |
| $0.02$          | 10 min   |
| $0.01$          | ?        |

<details>
<summary>Result</summary>

Four times as long, about 40 minutes. The QPU overhead grows with the inverse of
the square of the precision, so half the error costs four times more.

</details>

Its cost model is, roughly:

$$T_{QPU} \approx a\,\frac{e^{\alpha\,IF \cdot V_a}}{\epsilon^2} + b$$

where $V_a$ is the active volume of the circuit (the two-qubit gates that affect
the observable), $IF$ the infidelity of the native gates and $\epsilon$ the
requested precision. It grows with $1/\epsilon^2$ and exponentially with the
active volume. In the code, `alpha` groups $\alpha \cdot IF$:

```python
import math


def qpu_time(eps, va, a=0.004, alpha=0.35, b=60.0):
    return a * math.exp(alpha * va) / eps**2 + b


va = 10
for eps in (0.02, 0.01):
    t = qpu_time(eps, va)
    print(f"eps={eps}: {t:.0f} s in total, {t - 60:.0f} s of variable part")
```

```text
eps=0.02: 391 s in total, 331 s of variable part
eps=0.01: 1385 s in total, 1325 s of variable part
```

The variable part grew fourfold when asking for half the error. The sliders show
the full cost: move $\epsilon$ and the active volume.

```figure
48-circuit-functions
```

That is why QESEM has a mode to estimate the time before you spend any:
`estimate_time_only`. With a simulated backend, such as `fake_fez`, it uses no
QPU time.

```python no-run
job = qesem.run(
    pubs=[(circ, [avg_magnetization])],
    options={"estimate_time_only": "empirical"},
    backend_name="fake_fez",
)
job.result()[0].metadata["time_estimation_sec"]
```

## Performance Management, from Q-CTRL

Performance Management, from Fire Opal, automatically applies AI-guided error
suppression, with no configuration. It adds no QPU time and no extra qubits:
unlike mitigation, it stops the errors from happening.

It offers two primitives, Sampler and Estimator, compatible with IBM's: you only
change who runs them.

```python no-run
perf_mgmt = catalog.load("q-ctrl/performance-management")
job = perf_mgmt.run(primitive="estimator", pubs=estimator_pubs, backend_name="ibm_fez")
job = perf_mgmt.run(primitive="sampler", pubs=sampler_pubs, backend_name="ibm_fez")
```

In their tests on Fez, two examples with full success:

| Example            | Qubits | Success |
| ------------------ | ------ | ------- |
| Bernstein-Vazirani | 50     | 100 %   |
| QFT                | 30     | 100 %   |

## Orbit, from Quantum Elements

Orbit combines three techniques: optimized transpilation, dynamical decoupling
and readout error mitigation. It shines on circuits with idle periods, such as
dynamic circuits with mid-circuit measurements or error correction.

It is not a black box: you can turn each component on or off and compare
configurations. For example, the same circuit in `raw` mode, without Orbit, as a
reference, and in `orbit` mode:

```python no-run
orbit = catalog.load("quantum-elements/orbit")
job = orbit.run(
    primitive="sampler",
    pubs=pubs,
    backend_name="ibm_kingston",
    options={"pub_options": [{"mode": "raw"}, {"mode": "orbit"}]},
)
```

On a ten-qubit dynamic Fourier transform, the fidelity went from 2 % to about 55
%.

**Think.** You need an unbiased expectation value with a guaranteed precision,
and you want to know beforehand how much QPU time it will cost. Which function
fits best?

<details>
<summary>Answer</summary>

QESEM: it gives unbiased results with a precision you choose, and its
`estimate_time_only` mode estimates the QPU time before running. Orbit and
Performance Management suppress errors, but they do not guarantee zero bias or
estimate times.

</details>

## Your turn

Three exercises on the cost of asking for precision: a sweep that measures the
spread of an estimator for several precisions, the fix of the exponent in the
QPU time formula and the inverse function `reachable_precision`.

```exercise
precision-sweep
qpu-time
reachable-precision
```

## To think about

- If the cost grows with the inverse of the square of the precision, how would
  you decide what error you can afford in an experiment with a limited QPU
  budget?
- You have a deep Trotter circuit and a high-weight observable. Which circuit
  function would you choose and why?

## Summary

- TEM (Algorithmiq): mitigation in postprocessing with tensor networks and IC
  measurements.
- QESEM (Qedma): unbiased values with guaranteed precision · time estimate
  beforehand · cost $\propto e^{\alpha\,V_a}/\epsilon^2$.
- Performance Management (Q-CTRL): automatic AI suppression · `sampler` and
  `estimator`.
- Orbit (Quantum Elements): transpilation, dynamical decoupling and readout
  mitigation · `raw`/`orbit` modes.

To go further on your own:

- Read the benchmarks section of each function and note what circuit size they
  handle.
- If you have access, compare on one circuit the result of `Estimator` with
  `resilience_level=2` and that of a circuit function.
- Original guides:
  [algorithmiq-tem](https://quantum.cloud.ibm.com/docs/en/guides/algorithmiq-tem),
  [qedma-qesem](https://quantum.cloud.ibm.com/docs/en/guides/qedma-qesem),
  [q-ctrl-performance-management](https://quantum.cloud.ibm.com/docs/en/guides/q-ctrl-performance-management)
  and
  [quantum-elements-orbit](https://quantum.cloud.ibm.com/docs/en/guides/quantum-elements-orbit).
