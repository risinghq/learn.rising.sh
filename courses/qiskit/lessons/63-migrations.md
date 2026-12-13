# Versions and migrations

Qiskit uses semantic versioning with extended support for the previous major
version. You will see how to migrate to 1.0 and to 2.0, what changes with
client-side primitives and where to follow the news.

You need to know the transpiler, the classical control from the earlier units
and the primitives with their options. You do not need an account: everything is
checked locally.

## Semantic versioning

The version number `X.Y.Z` has three parts:

| Level | Frequency           | Content                                |
| ----- | ------------------- | -------------------------------------- |
| major | at least every year | incompatible changes                   |
| minor | every ~3 months     | new features, patches and deprecations |
| patch | as needed           | fixes and documentation                |

And besides: when a new major version comes out, the previous one keeps
receiving fixes for at least six months and security patches for one year. The
public API the policy talks about is what is documented and has no leading
underscore; Python versions and dependencies are not part of it.

## Qiskit 1.0: the end of the metapackage

Before 1.0, `qiskit` was a metapackage: the code lived in `qiskit-terra` and
installing `qiskit` brought several packages. With 1.0 the code moved into
`qiskit` itself, and the others (Aer, IBM Runtime) are installed separately.

You cannot upgrade in place: you have to create a new virtual environment with a
constraints file that prevents reinstalling `qiskit-terra`.

```sh
python -m venv ~/.virtualenvs/qiskit_1.0
source ~/.virtualenvs/qiskit_1.0/bin/activate
echo "qiskit-terra" > constraints.txt
pip install -c constraints.txt qiskit
```

To review old code, `flake8-qiskit-migration` detects imports, methods, modules
or patterns that no longer work, such as `from qiskit import execute`.

## Qiskit 2.0

Three main changes. First, `c_if` is gone: classical control uses `if_test`
blocks on the whole register.

### Before running, place a bet

A circuit applies a Hadamard to two qubits, measures them into a register `cr`
and opens an `if_test` block that applies an X when `cr` equals 3. What does
`dict(qc.count_ops())` print?

<details>
<summary>Result</summary>

`{'h': 2, 'measure': 2, 'if_else': 1}`: the conditional ends up as a single
`if_else` operation.

</details>

```python
from qiskit.circuit import QuantumCircuit, QuantumRegister, ClassicalRegister

qr, cr = QuantumRegister(2, "q"), ClassicalRegister(2, "c")
qc = QuantumCircuit(qr, cr)
qc.h([0, 1])
qc.measure(qr, cr)
with qc.if_test((cr, 3)):
    qc.x(0)
print(dict(qc.count_ops()))
```

```text
{'h': 2, 'measure': 2, 'if_else': 1}
```

Second: instructions no longer carry `duration` or `unit`; that now lives in the
backend's `Target`. For the duration of an already transpiled circuit you use
`estimate_duration`.

```python
from qiskit.providers.fake_provider import GenericBackendV2

target = GenericBackendV2(5, seed=1).target
print(getattr(target["cx"][2, 4], "duration", None))
```

```text
6.97524e-07
```

Third: `qiskit.pulse` was removed entirely (usage was low and it was costly to
maintain).

## The transpiler in 2.0

The loose constraints (`backend_properties`, `instruction_durations`,
`timing_constraints`) are also gone: everything goes in a `Target`. You build
one from scratch with `Target()` plus `add_instruction`, take it from a fake
backend such as `GenericBackendV2`, or assemble it with
`Target.from_configuration`. Passing `coupling_map` or `basis_gates` together
with `backend` does not keep those constraints; it gives a warning, because
those constraints came from the `Target`, not from the backend.

```python
from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate, XGate
from qiskit.transpiler import Target, InstructionProperties, generate_preset_pass_manager

target = Target(num_qubits=2)
target.add_instruction(CXGate(), {(0, 1): InstructionProperties(error=1e-4, duration=5e-7)})
target.add_instruction(
    XGate(),
    {
        (0,): InstructionProperties(error=1e-5, duration=5e-8),
        (1,): InstructionProperties(error=2e-5, duration=6e-8),
    },
)
pm = generate_preset_pass_manager(target=target)
print(pm.run(QuantumCircuit(2)).num_qubits)
```

```text
2
```

## Client-side primitives

Since `qiskit-ibm-runtime` 0.50, `Sampler` and `Estimator` are reimplemented on
the client side, on top of `Executor`: you can open the code and see what it
does. Migrating is almost always a change of imports: the primitives come from
`executor_sampler` and `executor_estimator` instead of the root package, and the
options from `options_models`.

```python
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.options_models import EstimatorOptions, SamplerOptions
```

`mode`, `options` and `run` are the same, and so is the structure of PUBs and
results.

### Before assigning, place a bet

The options of the new primitive are Pydantic models with validation. If you
assign an option that was removed, such as `options.seed_estimator = 1`, what
happens?

<details>
<summary>Result</summary>

A `ValidationError`: the model validates each assignment and rejects what does
not exist.

</details>

## What changes in the options

The options are Pydantic models: to turn them into a dictionary you use
`model_dump` instead of `asdict`, and assigning a removed option raises
`ValidationError`.

```python
from qiskit_ibm_runtime.options_models import EstimatorOptions

options = EstimatorOptions()
options.default_shots = 2000
print(options.model_dump()["default_shots"])
try:
    options.seed_estimator = 1
except Exception as exc:
    print(type(exc).__name__)
```

```text
2000
ValidationError
```

More changes: in a single job you cannot mix different values of shots or
precision; PUBs are grouped by value, one job per group and all in one batch.
And for PEA and PEC there is no implicit noise learning any more: it is done
with `NoiseLearnerV3` and the model is passed to the Estimator. To test without
an account, the `ConvertISAToClifford` pass from `qiskit_ibm_runtime` converts
the ISA circuit into a Clifford one, which is fast to simulate, although it
loses the layout: the observable is adapted with the layout of the original
circuit.

```python
from qiskit.transpiler import PassManager, generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez
from qiskit_ibm_runtime.transpiler.passes import ConvertISAToClifford

qc = QuantumCircuit(2)
qc.rx(0.3, 0)
qc.cx(0, 1)
isa = generate_preset_pass_manager(1, backend=FakeFez(), seed_transpiler=1).run(qc)
clifford = PassManager([ConvertISAToClifford()]).run(isa)
print(clifford.layout)
```

```text
None
```

**Calculate.** You have three PUBs in the same estimation: A and C with
precision $0.01$ and B with $0.05$. How many jobs do they go in?

<details>
<summary>Answer</summary>

Two: those that share a value can go together; each different precision value is
a separate job. Both come out in the same batch.

</details>

## Follow the news

There are changelogs per product: the SDK, the client and the compute service,
the transpilation service, the addons, the functions and the skills. The recent
ones: the platform was renamed IBM Quantum Compute Service and has an Enterprise
plan; `ibm_phoenix` is the Nighthawk r2; client 0.50 brings the primitive
changes; and Composer now understands OpenQASM 3.

## Your turn

Three migration exercises in plain Python: replace a `c_if` with an `if_test`
block, dump the options with `model_dump` and split a list of PUBs by precision.

```exercise
if-test-condition
pydantic-options
split-by-precision
```

## Your project: milestone IX

Milestone nine migrates the spin chain code to client-side primitives: the
Estimator computes the magnetization and the Sampler the counts, and everything
is packaged as a module.

## To think about

- Qiskit separates incompatible changes (major version) from new features (minor
  version). How would you use that to decide when to update a project that
  depends on Qiskit?
- In the migration to the client-side Estimator, what do you expect to stay the
  same and what would you check first? How would you check it without an
  account?

## Summary

- Semantic versioning `X.Y.Z`: major at least every year, minor every ~3 months;
  the previous major is kept for at least six months, and a year for security.
- Qiskit 1.0: end of the metapackage (`qiskit-terra`); new environment and
  `flake8-qiskit-migration`.
- Qiskit 2.0: no `c_if` (use `if_test`), no `qiskit.pulse` and the `Target`
  instead of loose constraints.
- `qiskit-ibm-runtime` 0.50: client-side Sampler/Estimator on top of `Executor`;
  Pydantic options with `model_dump` and `ValidationError`; no mixing precision
  in a job; explicit `NoiseLearnerV3`.

To continue on your own:

- Run `flake8-qiskit-migration` on an old Qiskit 0.x notebook and fix what it
  finds.
- Migrate one of your own scripts that uses the Estimator to client-side
  primitives and compare `job.inputs` before and after.
- Original guides:
  [qiskit-sdk-version-strategy](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-sdk-version-strategy),
  [qiskit-2.0](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-2.0),
  [qiskit-1.0](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-1.0),
  [metapackage-migration](https://quantum.cloud.ibm.com/docs/en/guides/metapackage-migration),
  [qiskit-1.0-installation](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-1.0-installation),
  [qiskit-1.0-features](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-1.0-features),
  [migrate-to-client-side-primitives](https://quantum.cloud.ibm.com/docs/en/guides/migrate-to-client-side-primitives)
  and
  [changelog-qiskit](https://quantum.cloud.ibm.com/docs/en/guides/changelog-qiskit).
