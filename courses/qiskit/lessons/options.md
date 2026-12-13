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

$$\text{default\_precision} = 0.015625 = \frac{1}{\sqrt{4096}}$$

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

<details>
<summary>Answer</summary>

1. The primitive copies the dictionary when it is created, so the later change
   to `opts` does not reach it. To change it you would need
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

<details>
<summary>Answer</summary>

The directed execution model: boxes annotated with Samplomatic, a samplex and
`Executor`. `Sampler` and `Estimator` choose the mitigation for you.

</details>

## Your turn

Three exercises on the options: set the same precision four ways, fix the common
mistake of changing the wrong object, and write a function that creates a raw or
protected `Estimator`.

```exercise
option-four-ways
options-copy
create-estimator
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
