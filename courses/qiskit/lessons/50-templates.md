# Qiskit Functions templates

The Qiskit Functions templates are open-source examples that package real
research workflows so you can run them on your Serverless account. You will tell
the two kinds of templates apart, deploy one on a simulator and apply its good
practices.

You need to have seen Serverless and the catalog functions, the earlier lessons
of this unit.

## Two kinds of templates

- **Implementation**: they apply advanced techniques from real experiments.
  Today there is one for chemistry and two for physics.
- **Base**: references for writing your own function, circuit or application:
  interface design, inputs and outputs, error messages, checkpoints and unit
  tests.

## Chemistry with an implicit solvent

The chemistry template, developed with the Cleveland Clinic, computes the
ground-state energy and the solvation free energy of a molecule in a solvent,
modeled as a continuous dielectric medium, the IEF-PCM model. For example,
methanol in water.

It follows the Qiskit pattern:

1. **Map**: prepares the data with PySCF and builds a LUCJ circuit with
   amplitudes from a CCSD calculation.
2. **Optimize**: transpiles it into an ISA circuit.
3. **Execute**: with `Sampler`.
4. **Post-process**: the bits with SQD, plus the IEF-PCM correction.

## Hamiltonian simulation with AQC-Tensor

The Hamiltonian simulation template shows how to build a function. It takes a
Hamiltonian, an initial state and observables, and returns expectation values
after the time evolution.

1. **Validate inputs**: reads and checks all the inputs at the start, to fail
   early if something is missing.
2. **AQC-Tensor**: compresses the first layers of the Trotter circuit into a
   shorter ansatz, optimized with matrix product states up to a target fidelity.
3. **Rest of Trotter**: adds the steps that were not compressed.
4. **Estimator**: transpiles and runs with mitigation.

### Before deploying, bet

You ask for 10 Trotter steps in total and a compression plan: 6 of those steps
are compressed into an ansatz of 2 layers, and the rest run uncompressed.

```python no-run
job = fn.run(
    hamiltonian=H,
    t_steps=10,
    aqc_segments=[{"n_steps": 6, "ansatz_steps": 2}],
    backend="statevector",
)
```

How many Trotter layers will the circuit of the last step have?

<details>
<summary>Result</summary>

Six. Two ansatz layers, plus the four steps that are not compressed:
`ansatz_steps + t_steps - n_steps`.

</details>

## Deploying a template

You download the `source_files/` folder from the template repository and upload
it with `QiskitFunction`, as in the Serverless lesson, declaring its pip
dependencies. The AQC + Trotter one only requires three inputs: the Hamiltonian
(a one-dimensional chain with nearest neighbors), the number of Trotter steps
and the compression plan.

```python no-run
fn = QiskitFunction(
    title="aqc-dynamics-function",
    entrypoint="program.py",
    working_dir="source_files/",
    dependencies=DEPENDENCIES,
)
serverless.upload(fn)
job = fn.run(
    hamiltonian=H,
    t_steps=10,
    aqc_segments=[{"n_steps": 6, "ansatz_steps": 2}],
    backend="statevector",
)  # or "fake", or "runtime"
```

The same function runs in three places with the same code:

| `backend`     | What it is                | QPU |
| ------------- | ------------------------- | --- |
| `statevector` | exact                     | no  |
| `fake`        | simulation with noise     | no  |
| `runtime`     | real QPU, with mitigation | yes |

Test on the simulators first: they spend no QPU time. Locally, the same idea:
the Trotter chain with `StatevectorEstimator` and with the Aer estimator on
`FakeBelemV2`, which adds the backend's noise.

```python
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer.primitives import EstimatorV2 as AerEstimator
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

n = 4


def chain(k):
    qc = QuantumCircuit(n)
    for _ in range(k):
        for a in range(0, n - 1, 2):
            qc.rzz(0.4, a, a + 1)
        for a in range(1, n - 1, 2):
            qc.rzz(0.4, a, a + 1)
        for a in range(n):
            qc.rx(0.2, a)
    return qc


M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
circuits = [chain(k) for k in range(4)]
exact = StatevectorEstimator().run([(c, M) for c in circuits]).result()

fake = FakeBelemV2()
pm = generate_preset_pass_manager(1, backend=fake, seed_transpiler=1)
pubs = []
for c in circuits:
    isa = pm.run(c)
    pubs.append((isa, M.apply_layout(isa.layout)))
noisy = (
    AerEstimator.from_backend(fake, options={"run_options": {"seed_simulator": 3}})
    .run(pubs, precision=0.02)
    .result()
)
for k, (e, r) in enumerate(zip(exact, noisy)):
    print(f"k={k}: exact {e.data.evs:.4f} | with noise {r.data.evs:.4f}")
```

```text
k=0: exact 1.0000 | with noise 1.0408
k=1: exact 0.9801 | with noise 1.0032
k=2: exact 0.9285 | with noise 0.9375
k=3: exact 0.8645 | with noise 0.8630
```

The exact version measures the algorithm; the noisy version anticipates what the
QPU will see. Both come from the same code.

**Think.** Your function takes 20 minutes to map the problem and then fails
because an argument was missing. Which template good practice would have avoided
that loss?

<details>
<summary>Answer</summary>

Reading and validating the inputs at the start of the program: the function
fails in seconds, before spending resources.

</details>

## Your turn

Three exercises with the pattern of a template, on local simulators: compare the
same chain on `statevector` and on `fake`, fix a function so that it validates
before building, and write `steps_on_qpu` with validation of the compression
plan.

```exercise
two-backends
validate-early
steps-on-qpu
```

## Your project: milestone VIII

Milestone eight of the spin project joins two techniques of this unit that chase
the same goal from opposite sides: OBP absorbs the last layers into the
observable and AQC-Tensor compresses the first ones into an ansatz. In the
practice you will use OBP.

These exercises recompute the chain with its exact evolution, take layers into
the observable with `backpropagate` up to a limit of terms and a maximum depth,
and set a budget with `OperatorBudget`. The practice recomputes what the earlier
milestones did, so it does not depend on them.

```exercise
milestone8-start
milestone8-absorb
milestone8-savings
```

## Your project: milestone X

The final report gathers what you need to write a reproducible result:

$$M(t) = \frac{1}{N}\sum_i \langle Z_i \rangle$$

You recompute the magnetization of your spin chain: the exact curve, the Trotter
steps and the simulation with the noise of Fake Fez. You choose how many steps
to use, balancing the error against the depth of the transpiled circuit. And you
write the report: parameters, results table, software versions and the citation
of Qiskit and of the QPU. With the same seeds, anyone gets the same numbers.

These exercises compute the two curves, choose the number of steps under an
error and depth bound, and generate the report in Markdown.

```exercise
milestone10-reference
milestone10-curve
milestone10-report
```

## To think about

- Which errors in your function would you find with `statevector` before
  spending QPU time, and which only with `fake`?
- With a fixed limit of terms, the depth saving stays constant as steps are
  added. What does that imply for very long Trotter circuits, and how would
  AQC-Tensor help you?

## Summary

- Implementation templates: chemistry (SQD + IEF-PCM), Hamiltonian simulation,
  AQC + Trotter.
- Base templates: circuit function and application function, with good
  practices.
- They deploy on your Serverless account:
  `QiskitFunction(..., dependencies=[...])`.
- Validate inputs at the start · test on `statevector` or `fake` before
  `runtime`.

To go further on your own:

- Clone the
  [templates repository](https://github.com/qiskit-community/qiskit-function-templates)
  and read the base circuit function template.
- Follow the
  [neutron scattering](https://quantum.cloud.ibm.com/docs/en/tutorials/simulate-neutron-scattering-with-a-serverless-workflow)
  tutorial, which uses the AQC + Trotter template.
- Original guides:
  [qiskit-function-templates](https://quantum.cloud.ibm.com/docs/en/guides/qiskit-function-templates),
  [function-template-chemistry-workflow](https://quantum.cloud.ibm.com/docs/en/guides/function-template-chemistry-workflow),
  [function-template-hamiltonian-simulation](https://quantum.cloud.ibm.com/docs/en/guides/function-template-hamiltonian-simulation)
  and
  [function-template-aqc-trotter](https://quantum.cloud.ibm.com/docs/en/guides/function-template-aqc-trotter).
