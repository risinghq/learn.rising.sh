# Estimator on hardware

`Estimator` computes expected values of observables. You will see its full
inputs and outputs, how it combines observables and parameters, how it estimates
the error, and which options control precision and resilience.

You need to have run the `Estimator` once, as in the hello world lesson.

## The four steps

1. Pick the processor with the service. For fractional gates, request the
   backend with `use_fractional_gates=True`.
2. Create the circuit and observables, and transpile them to an ISA circuit.
3. Create the `Estimator` with a mode: `backend` for a single job, `batch` for a
   batch, `session` for a dedicated window.
4. Call `run` with the PUBs.

```python no-run
backend = service.least_busy(operational=True, simulator=False, min_num_qubits=127)

isa_circuit = pm.run(circuit)
isa_observable = observable.apply_layout(isa_circuit.layout)

estimator = Estimator(mode=backend)  # or mode=batch / mode=session
job = estimator.run([(isa_circuit, isa_observable, param_values)])
```

## The sweep of a single PUB

A PUB is `(circuit, observables, parameters, precision)`. If the circuit has
measurements, they are ignored. Observables in the same PUB that commute qubit
by qubit are grouped and measured together. In different PUBs, they are not.

The guide's example: a circuit with two parameters, a sweep of value sets and a
list of observables.

```python
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit import Parameter
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

backend = FakeManilaV2()
theta, phi = Parameter("θ"), Parameter("φ")
circuit = QuantumCircuit(2)
circuit.ry(theta, 0)
circuit.ry(phi, 1)
circuit.cx(0, 1)

params = np.vstack([np.linspace(-np.pi, np.pi, 20), np.linspace(-4 * np.pi, 4 * np.pi, 20)]).T
observables = [
    [SparsePauliOp(["XX", "IY"], [0.5, 0.5])],
    [SparsePauliOp("XX")],
    [SparsePauliOp("IY")],
]
```

`params` has shape `(20, 2)`: twenty sets of two values. `observables` has shape
`(3, 1)`: three rows of one observable each. The first row is a single
`SparsePauliOp` with two terms, which it adds with their coefficients.

```python
pm = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=42)
isa = pm.run(circuit)
mapped = [[op.apply_layout(isa.layout) for op in row] for row in observables]
estimator = Estimator(mode=backend)
estimator.options.simulator.seed_simulator = 11
job = estimator.run([(isa, mapped, params)])
```

### Before you read the result, bet

The parameters have shape `(20, 2)` and the observables `(3, 1)`. What shape
will `data.evs` have?

<details>
<summary>Result</summary>

`(3, 20)`. The observables and the sweep align from the right and combine by
broadcasting: three rows, one per observable, and twenty columns, one per set of
parameters.

</details>

```python
res = job.result()
print(res[0].data.evs.shape)
```

```text
(3, 20)
```

Sixty expected values in a single call.

## The outputs

Each PUB gives a `PubResult` with `data` and `metadata`. `data` holds `evs`, the
expected values; `stds`, their standard deviations; and
`ensemble_standard_error`. Depending on the mitigation there can be more fields.

```python
print(list(res[0].data.keys()))
print(res.metadata["shots"], res.metadata["target_precision"])
```

```text
['evs', 'stds', 'ensemble_standard_error']
4096 None
```

The metadata of the `PrimitiveResult` records the options used and the shots
that were decided. We set nothing, so the default precision turned
`default_precision` into 4096 shots, and `target_precision` stays `None`.

## How it computes the error

Besides the mean value, `Estimator` estimates its error. Without extrapolation
to zero noise, each shot is a point estimate, and `stds` is its standard
deviation over the square root of the number of shots:

$$
"stds" = (sigma_(cal(O)))/(sqrt(N_"shots")) wide "ensemble_standard_error" = (sigma_"twirls")/(sqrt(N_"twirls"))
$$

With gate twirling, the estimates are grouped by randomization, and the second
number divides the deviation between groups by the square root of the number of
twirls. Without twirling, the two are equal. With ZNE, the reported error is the
uncertainty of the fit evaluated at zero noise. If the fit is bad, it can be
huge.

## How many shots?

You can give the precision in several places, and the first in this list wins:

| Priority | Where                                                      |
| -------- | ---------------------------------------------------------- |
| 1        | precision inside the PUB                                   |
| 2        | `run(..., precision=)`                                     |
| 3        | twirling: `num_randomizations` × `shots_per_randomization` |
| 4        | `options.default_shots`                                    |
| 5        | `options.default_precision` ($0.015625 = 1 / sqrt(4096)$)  |

If you ask for a precision that needs more shots than the twirling configuration
allows, the job fails. Since 0.50, all the PUBs of one job must have the same
precision. If you mix them, you get an error. More precision means more QPU
time.

**Think.** With `default_precision = 0.05` in the options, which precision does
`estimator.run([(qc1, obs1), (qc2, obs2)], precision=0.02)` use?

<details>
<summary>Answer</summary>

0.02, for both PUBs. The `run` argument takes priority over the options, and the
0.50 rule requires both to match.

</details>

## The Estimator options

| Option                      | Values                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| `resilience_level`          | 0 · **1** · 2                                                                                |
| `dynamical_decoupling`      | `enable` · `sequence_type`: XX, XpXm, XY4                                                    |
| `twirling`                  | `enable_gates` · `enable_measure` · `num_randomizations` · `strategy`                        |
| `resilience`                | `measure_mitigation` · `zne_mitigation` (`noise_factors`, `extrapolator`) · `pec_mitigation` |
| `execution` · `environment` | `init_qubits`, `rep_delay` · `log_level`, `job_tags`                                         |
| `max_execution_time`        | 1 – 10,800 s                                                                                 |

`resilience_level` 0 turns off all mitigation and suppression. That is useful if
you research your own techniques. 1 is the default.

## Incompatible techniques

| Technique            | Incompatible with                                     |
| -------------------- | ----------------------------------------------------- |
| Dynamical decoupling | fractional gates · stretch                            |
| Twirling             | non-Clifford entanglers · measurement only at the end |
| PEA                  | fractional · folding ZNE · PEC                        |
| PEC                  | fractional · folding ZNE · PEA                        |

**Think.** You are testing your own mitigation technique and you want the data
with no IBM correction at all. Which option do you change?

<details>
<summary>Answer</summary>

`resilience_level = 0`. It is the level that turns off mitigation and
suppression, so the circuit is measured as it is.

</details>

## Example: the CHSH inequality

A Bell circuit with an extra `ry(θ)` rotation, twenty-one values of θ between 0
and 2π and four observables: `ZZ`, `ZX`, `XZ` and `XX`. The shapes `(4, 1)` and
`(21, 1)` give 84 expected values in a single job.

```python
theta = Parameter("θ")
chsh = QuantumCircuit(2)
chsh.h(0)
chsh.cx(0, 1)
chsh.ry(theta, 0)
phases = [[ph] for ph in np.linspace(0, 2 * np.pi, 21)]
ops = np.fromiter([SparsePauliOp(p) for p in ["ZZ", "ZX", "XZ", "XX"]], dtype=object).reshape(
    (4, 1)
)
chsh_isa = pm.run(chsh)
isa_ops = [[op.apply_layout(chsh_isa.layout)] for op in ops.flat]
estimator = Estimator(mode=backend, options={"default_shots": int(1e4)})
estimator.options.simulator.seed_simulator = 9
chsh_evs = estimator.run([(chsh_isa, isa_ops, phases)]).result()[0].data.evs
S = chsh_evs[0] - chsh_evs[1] + chsh_evs[2] + chsh_evs[3]
print(chsh_evs.shape, round(float(np.max(np.abs(S))), 2))
```

```text
(4, 21) 2.75
```

The four curves oscillate between −1 and 1, out of phase. Combined into $S =
chevron.l Z Z chevron.r - chevron.l Z X chevron.r + chevron.l X Z chevron.r +
chevron.l X X chevron.r$, the maximum of $| S |$ goes past 2: the bound that no
hidden-variable theory can exceed. It is the violation of the Bell inequality,
measured even with the noise of the simulated backend.

## Move it

The slider sweeps θ. The curve is $S ( theta ) = 2 cos theta - 2 sin theta$. The
dashed lines mark the classical bound $| S | = 2$.

```figure
chsh
```

Near $theta = 3 pi / 4$ the value drops below $- 2$. That is where the violation
lives.

```exercise
parameter-sweep
adjust-precision
s-value
```

## To think about

- Each hundredth of precision is paid for with processor time. How do you decide
  how much precision your experiment deserves?
- The error of an expected value is not only statistical: with ZNE it can come
  from the fit. What would you look at before trusting a mitigated result?

## Summary

- `Estimator(mode=backend | batch | session)` and PUB
  `(circuit, observables, parameters, precision)`.
- `data` holds `evs`, `stds` and `ensemble_standard_error`. The metadata records
  the options used.
- Observables and parameters combine by broadcasting inside each PUB.
- Precision precedence: PUB > `run()` > twirling > `default_shots` >
  `default_precision`.
- `resilience_level` 0, 1 (the default) or 2. Some techniques are incompatible
  with each other.

To go further on your own:

- Run the CHSH example locally and plot the four curves and $| S |$.
- Original guides:
  [get-started-with-estimator](https://quantum.cloud.ibm.com/docs/en/guides/get-started-with-estimator),
  [estimator-input-output](https://quantum.cloud.ibm.com/docs/en/guides/estimator-input-output),
  [estimator-options](https://quantum.cloud.ibm.com/docs/en/guides/estimator-options)
  and
  [estimator-examples](https://quantum.cloud.ibm.com/docs/en/guides/estimator-examples).

$$
$$
