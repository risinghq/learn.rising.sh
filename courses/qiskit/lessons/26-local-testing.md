# Local testing mode and fake backends

Local testing mode lets you test programs written for IBM Quantum on your own
computer, before you send them to real hardware. Once they work, you only change
the backend.

You need the previous lesson: Aer noise models.

## Fake backends and AerSimulator

There are two paths:

- The **fake backends**, from `qiskit_ibm_runtime.fake_provider`, imitate real
  processors with snapshots: coupling map, basis gates and qubit properties,
  noise included.
- An **`AerSimulator`**, faster and more flexible, with your own noise models.

It helps to have Qiskit Aer installed: the fake backends use it underneath, and
it already comes with `rising`.

## With a fake backend

Since `qiskit-ibm-runtime` 0.50, `Sampler` and `Estimator` are client-side
primitives: they live in the `executor_sampler` and `executor_estimator`
modules. You pass the fake backend as `mode`, and a seed in the simulator
options gives reproducible results.

```python
from qiskit.circuit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_sampler import Sampler
from qiskit_ibm_runtime.fake_provider import FakeManilaV2

qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
qc.measure_all()
fake_manila = FakeManilaV2()
isa_qc = generate_preset_pass_manager(backend=fake_manila, optimization_level=1).run(qc)
sampler = Sampler(mode=fake_manila, options={"simulator": {"seed_simulator": 42}})
print(sampler.run([isa_qc]).result()[0].data.meas.get_counts())
```

```text
{'11': 1934, '00': 1904, '10': 138, '01': 120}
```

Because of the noise, some `01` and `10` appear: `FakeManilaV2` reproduces a
real five-qubit processor. And notice: by default it uses 4096 shots.

## With AerSimulator

With `AerSimulator` it is the same: the program does not change, only the
backend. You can use the session syntax, although in local mode it is ignored,
because there are no sessions on your computer.

To simulate with the noise of a real device, `AerSimulator.from_backend` builds
a simulator with its noise model. Watch out: that model only includes some kinds
of noise, so it is usually less severe than the hardware.

```python
from qiskit_aer import AerSimulator
from qiskit_ibm_runtime import Session

aer_sim = AerSimulator()
isa_qc = generate_preset_pass_manager(backend=aer_sim, optimization_level=1).run(qc)
with Session(backend=aer_sim) as session:  # ignored locally
    result = Sampler(mode=session).run([isa_qc]).result()

noisy_sim = AerSimulator.from_backend(fake_manila)  # or a real backend
```

## Simulation methods

`AerSimulator` has several methods, chosen with `method=`:

| Method                                   | For                                      |
| ---------------------------------------- | ---------------------------------------- |
| `automatic`                              | pick by circuit and noise (default)      |
| `statevector`                            | ideal; with noise, per-shot trajectories |
| `density_matrix`                         | noisy circuits                           |
| `stabilizer` · `extended_stabilizer`     | Clifford · Clifford + a few T            |
| `matrix_product_state`                   | little entanglement, many qubits         |
| `unitary` · `superop` · `tensor_network` | circuit matrix · channel · GPU           |

### Place a bet before mitigating

With the client-side primitives, error suppression and mitigation happen on your
computer. With the old server-side primitives, those options had no effect in
local mode.

Let us try readout error mitigation with `Estimator` on `FakeManila`. The ideal
Bell state would give $\langle ZZ\rangle = 1$. What values do you expect?

1. 1.0 in both cases: the simulator is exact.
2. Unmitigated, close to 0.87; mitigated, closer to 1.
3. Unmitigated, close to 0.99; mitigated, close to 0.87.
4. Both close to 0.5.

```python
from qiskit.quantum_info import SparsePauliOp
from qiskit_ibm_runtime.executor_estimator import Estimator

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
isa = generate_preset_pass_manager(backend=fake_manila, optimization_level=1).run(bell)
obs = SparsePauliOp("ZZ").apply_layout(isa.layout)
for mitigation in (False, True):
    estimator = Estimator(mode=fake_manila, options={"simulator": {"seed_simulator": 42}})
    estimator.options.resilience.measure_mitigation = mitigation
    print(mitigation, estimator.run([(isa, obs)]).result()[0].data.evs)
```

```text
False 0.8642578125
True 0.9817262725501472
```

<details>
<summary>Result</summary>

It was option 2: without mitigation the result is 0.864, and with
`measure_mitigation` it rises to 0.982. Mitigation adds memory and time: to keep
local tests manageable, use small backends, noiseless simulators or Clifford
simulation.

</details>

## Goodbye to cloud simulators

IBM retired its cloud simulators on May 15, 2024. The reasons: general
simulation stops being useful around 50 qubits, even on supercomputers, and no
noise model captures all the dynamics of a real QPU.

Working with hardware teaches you to use mitigation and suppression, and to
adapt algorithms to the device. Simulators are still useful for developing and
testing, and on your computer they perform well. The recommendation: simulate
locally, run on hardware.

|             | Fake backends            | `AerSimulator`             | Clifford           |
| ----------- | ------------------------ | -------------------------- | ------------------ |
| Purpose     | imitate a specific QPU   | general use, fast          | Clifford circuits  |
| Noise       | the snapshot's           | custom or from calibration | ideal (or Pauli)   |
| Size        | that of the imitated QPU | larger                     | hundreds of qubits |
| Typical use | test transpilation       | general development        | error correction   |

**Think.** You want to check how your circuit transpiles and how much noise it
suffers on a specific IBM QPU, without spending hardware time. What do you use?

<details>
<summary>Answer</summary>

A fake backend of that QPU: it reproduces the coupling map, the basis gates and
the noise of the snapshot. `AerSimulator(method="stabilizer")` does not imitate
a specific QPU, and `StatevectorSampler` is ideal, with no map and no noise.

</details>

**Think.** With `qiskit-ibm-runtime` 0.50 or later, you turn on
`measure_mitigation` in an `Estimator` with a fake backend. Does it have an
effect?

<details>
<summary>Answer</summary>

Yes: the client-side primitives apply it locally. Only the server applying it
was how the old primitives, before 0.50, worked.

</details>

## Your turn

Three exercises. Bet how many shots `Sampler` takes by default on a fake backend
and run a Bell state. Swap the backend for an ideal `AerSimulator` without
touching the rest of the program. Complete a function that estimates $\langle
ZZ\rangle$ with and without mitigation.

```exercise
bell-fake-backend
noiseless-run
noise-mitigation
```

## Your project: milestone IV

Milestone four answers the spin-chain question with simulators: how the
magnetization evolves after the field is switched on, comparing the exact curve
with a noisy Aer simulation:

$$M(t) = \frac{1}{N} \sum_i \langle Z_i \rangle$$

First you recompute what you already have, the Hamiltonian, the Trotter circuit
and the observable, and complete the exact curve. Then you add depolarizing
noise to the CX gates and simulate with Aer. Last, you write a function that
tells you up to which time you can trust the noisy simulation: that time will
tell you how many steps to ask of the QPU when you reach the hardware.

The exercises write the exact curve, the noise model and the validity time.

```exercise
milestone4-curve
milestone4-noise
milestone4-validity
```

## To think about

- In your own words: why does IBM recommend simulating locally and running on
  hardware, if a noisy simulator already looks like the QPU?
- In milestone IV you used a simple depolarizing noise. What do you think it is
  missing compared with the fake backend of a real QPU, and how would you check?

## Summary

- In local mode you pass a fake backend or an `AerSimulator` as `mode`.
- Fake backends imitate real QPUs: map, basis gates and the snapshot's noise.
- Since `qiskit-ibm-runtime` 0.50, client-side mitigation can also be tested
  locally.
- Cloud simulators were retired on May 15, 2024: simulate locally, run on
  hardware.

To go further on your own:

- Repeat the mitigation test with `FakeBelemV2` and a 5-qubit GHZ, measuring
  $\langle Z_0 Z_4 \rangle$.
- Try `AerSimulator(method="matrix_product_state")` with a 60-qubit GHZ.
- Original guides:
  [local-testing-mode](https://quantum.cloud.ibm.com/docs/en/guides/local-testing-mode),
  [local-simulators](https://quantum.cloud.ibm.com/docs/en/guides/local-simulators).
