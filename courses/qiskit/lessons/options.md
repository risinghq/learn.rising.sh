# The primitives and their options

IBM offers three primitives and one shared options system. You will learn what
each one returns and the four ways to configure them, all on a simulated
processor, with no account.

You need to have run an `Estimator` once, as in the previous lesson.

## Three primitives

| Primitive         | Returns               | Errors                              |
| ----------------- | --------------------- | ----------------------------------- |
| `Estimator`       | expected values       | built-in suppression and mitigation |
| `Sampler`         | bit samples           | built-in suppression (DD, twirling) |
| `Executor` (beta) | samples, NumPy arrays | you decide everything: full control |

`Executor` is lower level: it samples, but it makes no decisions for you. In
return it gives full control and transparency, and capabilities that `Sampler`
does not have, such as more twirling groups or twirling with fractional gates.

## Client side

Since `qiskit-ibm-runtime` 0.50, `Sampler` and `Estimator` are client-side
primitives: they do most of the pre- and post-processing on your computer and
hand the execution to `Executor`. That gives more transparency and faster
debugging, and it lets you test mitigation locally. To use them, only change the
import:

```python
# before (server):
# from qiskit_ibm_runtime import Estimator, Sampler
# from qiskit_ibm_runtime.options import EstimatorOptions

# since 0.50 (client):
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.options_models import EstimatorOptions, SamplerOptions
from qiskit_ibm_runtime.fake_provider import FakeManilaV2
```

## What unset options are worth

### Before you touch anything, bet

You will create a local `Estimator` and print two options: the resilience level
and the default shots. What value do you think each one has?

<details>
<summary>Result</summary>

`resilience_level` is 1 and `default_shots` stays `None`. Not everything you
leave unset is `None`: some options already have a value and others stay empty.

</details>

```python
estimator = Estimator(mode=FakeManilaV2())
print(estimator.options.resilience_level, estimator.options.default_shots)
```

```text
1 None
```

With the shots empty, the default precision applies:

$$
"default_precision" = 0.015625 = 1/(sqrt(4096))
$$

### Precision is shots

A precision $epsilon$ asks for $1 / epsilon^2$ shots. To halve the error you pay
four times as much. The processor waits 250 µs between shots by default, so the
wait alone sets a floor for the time:

```python
from math import ceil

for precision in (0.1, 0.03, 0.015625, 0.01, 0.001):
    shots = ceil(1 / precision**2)
    print(f"{precision:<9} {shots:>8} shots {shots * 250e-6:>8.2f} s")
```

```text
0.1            100 shots     0.03 s
0.03          1112 shots     0.28 s
0.015625      4096 shots     1.02 s
0.01         10000 shots     2.50 s
0.001      1000000 shots   250.00 s
```

That is one basis with no mitigation. The last row spends more than 4 minutes of
the Open plan's 10 on a single number. And the precision covers only the
randomness of the shots: if the noise moves your value by 0.1, the third decimal
is worth nothing.

## The structure of the options

The options form a tree. The most used ones, like `resilience_level`, are at the
first level. The rest are grouped into categories, such as `execution` or
`dynamical_decoupling`. You write them as `options.option.suboption = value`. An
unset option can be `None`, and then its default value is used, which sometimes
depends on the resilience level.

```python
estimator.options.resilience_level = 2
estimator.options.dynamical_decoupling.enable = True
estimator.options.resilience.zne.noise_factors = [1, 3, 5]
```

### What a level turns on

The tree shows `None` for twirling and mitigation. `finalize_options()` returns
the values the job will really use:

```python
for level in (0, 1, 2):
    final = Estimator(mode=FakeManilaV2(), options={"resilience_level": level}).finalize_options()
    twirling, mitigation = final.twirling, final.resilience
    print(f"{level} gate twirling {twirling.enable_gates}", end=" | ")
    print(f"readout {mitigation.measure_mitigation} | ZNE {mitigation.zne_mitigation}")
```

```text
0 gate twirling False | readout False | ZNE False
1 gate twirling False | readout True | ZNE False
2 gate twirling True | readout True | ZNE True
```

Level 1 twirls the measurement and corrects the readout. Level 2 adds gate
twirling and zero-noise extrapolation, which repeats the circuit at three noise
levels. Dynamical decoupling is off at every level: you turn it on yourself.

## Four ways to set them

You can give options with a class instance or with a dictionary when you create
the primitive, by assigning attributes afterwards, or with `update`, to change
several at once. In the first two cases the primitive copies the options:
changing the original afterwards does not affect it. Because `options` is a
pydantic model, `model_dump()` turns it into a dictionary.

```python
backend = FakeManilaV2()
options = EstimatorOptions()
options.resilience_level = 2
options.resilience.zne_mitigation = True
estimator = Estimator(mode=backend, options=options)  # class
estimator = Estimator(mode=backend, options={"resilience_level": 2})  # dictionary
estimator.options.default_precision = 0.01  # attribute
estimator.options.update(default_precision=0.02, resilience={"zne_mitigation": True})  # update
print(estimator.options.default_precision, list(estimator.options.model_dump())[:4])
```

```text
0.02 ['default_precision', 'default_shots', 'execution', 'twirling']
```

**Think.** This code changes `opts` after creating the `Estimator`. Which
resilience level does the primitive use?

```python
opts = {"resilience_level": 1}
estimator = Estimator(mode=backend, options=opts)
opts["resilience_level"] = 2
```

<details data-kind="number" data-answer="1">
<summary>Answer</summary>

Level 1. The primitive copies the dictionary when it is created, so the later
change to `opts` does not reach it. To change it you would need
`estimator.options.resilience_level = 2`.

</details>

## The directed execution model

`Sampler` and `Estimator` are ideal for developing algorithms, but large-scale
experiments need more control. For them there is the directed execution model,
in beta, with four steps:

1. You group instructions into boxes and add annotations, which express the
   intent (for example, twirling) without yet generating the circuit variants.
   This is the Samplomatic package.
2. `build()` produces a circuit template and a samplex, which describes how to
   randomize its parameters.
3. `Executor` generates and runs the variants on the server.
4. You post-process: postselection, extrapolation, whatever you need.

If needed, `NoiseLearnerV3` first learns the noise model of each layer
(Pauli-Lindblad and TREX).

**Think.** You want to decide exactly which layers of the circuit are mitigated
and with how much injected noise. Which tool do you use?

<details data-kind="written" data-id="directed-execution">
<summary>Answer</summary>

The directed execution model: boxes annotated with Samplomatic, a samplex and
`Executor`. `Sampler` and `Estimator` choose the mitigation for you.

- Names the directed execution model.
- Lists its parts: annotated boxes, a samplex and `Executor`.
- Says `Sampler` and `Estimator` choose the mitigation for you.

</details>

## What goes wrong

**You tune a technique that is off.** This sets the noise factors of ZNE at
level 1, where ZNE does not run:

```python
estimator = Estimator(mode=backend, options={"resilience_level": 1})
estimator.options.resilience.zne.noise_factors = [1, 3, 5]
print(estimator.finalize_options().resilience.zne_mitigation)
```

```text
False
```

There is no error and no warning. The job runs without ZNE and the result looks
normal. Check `finalize_options()` before you spend time on hardware.

**You set the shots and the precision.** Two options ask for the same thing, so
one loses. Between `default_shots` and `default_precision`, the shots win:
`default_shots=100` with `default_precision=0.01` runs 100 shots, not 10,000.
But `run(pubs, precision=0.01)` beats both and runs 10,000. Set only one.

**You misspell an option.** This one is safe. The options are checked when you
set them, not when the job runs:

```python
from pydantic import ValidationError

for wrong in ({"resiliense_level": 1}, {"resilience_level": 3}):
    try:
        Estimator(mode=backend, options=wrong)
    except ValidationError as error:
        print(error.errors()[0]["loc"][0], "->", error.errors()[0]["msg"])
```

```text
resiliense_level -> Extra inputs are not permitted
resilience_level -> Input should be 0, 1 or 2
```

```exercise
option-four-ways
options-copy
create-estimator
shot-budget
```

## To think about

- More control is also more responsibility. What do you lose by going down from
  `Estimator` to `Executor`? What do you gain?
- An unset option uses the service default. When is it better to leave it as
  `None`, and when should you set it by hand?

## Summary

- `Estimator`, `Sampler` and `Executor`, from highest to lowest level.
- Since 0.50 they run on the client side: `executor_estimator` and
  `executor_sampler`.
- Options are set with a class, a dictionary, attributes or `update()`. The
  primitive copies the ones it receives when it is created.
- `None` means the default value, which sometimes depends on the resilience
  level. `finalize_options()` shows the values the job will use.
- A precision $epsilon$ costs $1 / epsilon^2$ shots for each basis and noise
  level.
- The directed execution model gives full control over mitigation: annotated
  boxes, samplex, `Executor` and `NoiseLearnerV3`.

To go further on your own:

- Create a local `Estimator`, print `estimator.options.model_dump()` and find
  which options are still `None`.
- Read the
  [Samplomatic](https://quantum.cloud.ibm.com/docs/en/addons/samplomatic) guide
  to learn the annotation types.
- Original guides:
  [qiskit-runtime-primitives](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-runtime-primitives),
  [runtime-options-overview](https://quantum.cloud.ibm.com/docs/en/guides/runtime-options-overview)
  and
  [directed-execution-model](https://quantum.cloud.ibm.com/docs/en/guides/directed-execution-model).
