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

## What each method costs

The table says what each method is for. The cost says when you have to switch.
These are times on an 8-core desktop with 30 GB of memory, 1000 shots each.

`statevector` stores $2^n$ complex amplitudes of 16 bytes: $16 dot 2^n$ bytes. A
GHZ state takes 0.07 s and 16 MB at 20 qubits, 0.9 s and 268 MB at 24, and 7.3 s
and 2.15 GB at 27. Every extra qubit doubles both, so 33 qubits would need 137
GB. The method does not care what the circuit does, only how wide it is.

`matrix_product_state` stores one small tensor per qubit. Its cost depends on
the **bond dimension**: the Schmidt rank across each cut between qubits $0..k-1$
and $k..n-1$. A GHZ state has rank 2 at every cut, whatever $n$ is, so MPS runs
it in 0.06 s at 27 qubits and 2.2 s at 1000.

Change the circuit and the order flips.
`efficient_su2(n, reps=4, entanglement="full")` with random angles has a cx
between every pair of qubits. At 8 qubits its Schmidt ranks are $2, 4, 8, 16, 8,
4, 2$, the largest a state of that size allows. Then MPS pays for full
entanglement on top of its bookkeeping:

| Qubits | cx gates | `statevector` | `matrix_product_state` |
| ------ | -------- | ------------- | ---------------------- |
| 12     | 264      | 0.02 s        | 0.7 s                  |
| 14     | 364      | 0.04 s        | 4.6 s                  |
| 16     | 480      | 0.08 s        | 31 s                   |
| 20     | 760      | 1.9 s         |                        |
| 22     | 924      | 8.1 s         |                        |
| 24     | 1104     | 38 s          |                        |

MPS grows about 7 times per two qubits here. `statevector` grows 2 times up to
16 qubits and between 4 and 5 times from 20 on. `stabilizer` sits in between on
GHZ: 0.04 s at 50 qubits, 1.5 s at 200 and 8.6 s at 400, because every shot
measures every qubit through the tableau. It does not run the ansatz at all,
since `ry` and `rz` with random angles are not Clifford gates.

The rule that comes out: `statevector` up to about 25 qubits for anything,
`matrix_product_state` beyond that only when the Schmidt ranks stay small, and
`stabilizer` for Clifford circuits. `automatic` makes this choice from the
gates, but it cannot see the bond dimension before it runs.

### Place a bet before mitigating

With the client-side primitives, error suppression and mitigation happen on your
computer. With the old server-side primitives, those options had no effect in
local mode.

Let us try readout error mitigation with `Estimator` on `FakeManila`. The ideal
Bell state would give $chevron.l Z Z chevron.r = 1$. What values do you expect?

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

Mitigation also has a price in precision. The standard error rises from 0.0085
to 0.0096, about 14%, at the same 4096 shots. It pays here: the unmitigated
value is 0.136 below 1, which is 16 standard errors of bias.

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

<details data-kind="written" data-id="fake-backend">
<summary>Answer</summary>

A fake backend of that QPU: it reproduces the coupling map, the basis gates and
the noise of the snapshot. `AerSimulator(method="stabilizer")` does not imitate
a specific QPU, and `StatevectorSampler` is ideal, with no map and no noise.

- Names a fake backend of that QPU.
- Says it reproduces the coupling map, basis gates and noise.
- Rules out the stabilizer simulator and `StatevectorSampler`.

</details>

**Think.** With `qiskit-ibm-runtime` 0.50 or later, you turn on
`measure_mitigation` in an `Estimator` with a fake backend. Does it have an
effect?

<details data-kind="written" data-id="local-mitigation">
<summary>Answer</summary>

Yes: the client-side primitives apply it locally. Only the server applying it
was how the old primitives, before 0.50, worked.

- Answers yes.
- Says the client-side primitives apply the mitigation locally.
- Contrasts with the old primitives, where only the server applied it.

</details>

## What goes wrong

**An observable that ignores the layout.** The transpiled circuit is as wide as
the backend, not as your circuit. The observable has to be widened to match,
with `apply_layout`:

```python
try:
    Estimator(mode=fake_manila).run([(isa, SparsePauliOp("ZZ"))])
except ValueError as error:
    print(isa.num_qubits, error)
```

```text
5 The number of qubits of the circuit (5) does not match the number of qubits of the ()-th observable (2).
```

**A circuit that was never transpiled.** Passing `qc` straight to a `Sampler`
with a fake backend raises `AerError: 'unknown instruction: h'`. The fake
backend accepts only its basis gates (`cx`, `rz`, `sx`, `x`), as the real QPU
does.

**A method that fails without an exception.** `stabilizer` refuses a T gate, but
it does not raise. The job returns, and only `result.success` tells you:

```python
clifford_sim = AerSimulator(method="stabilizer")
qc_t = QuantumCircuit(1)
qc_t.h(0)
qc_t.t(0)
qc_t.measure_all()
print(clifford_sim.run(qc_t).result().success)
```

```text
False
```

The status text names the invalid instruction. Calling `get_counts()` on that
result raises a second, less helpful error, so check `success` first.

**The pass manager refuses a wide circuit.** An `AerSimulator` reports a width
that depends on its method: 63 qubits for `matrix_product_state`. The simulator
runs wider circuits, but a pass manager built from that backend does not, and
its message blames `measure`. Give the pass manager the basis gates instead of
the backend:

```python
ghz = QuantumCircuit(100)
ghz.h(0)
for q in range(99):
    ghz.cx(q, q + 1)
ghz.measure_all()

mps_sim = AerSimulator(method="matrix_product_state")
print(mps_sim.num_qubits)
try:
    generate_preset_pass_manager(1, backend=mps_sim).run(ghz)
except Exception as error:
    print(type(error).__name__, error)
isa_ghz = generate_preset_pass_manager(1, basis_gates=["h", "cx"]).run(ghz)
print(mps_sim.run(isa_ghz, shots=1000).result().success)
```

```text
63
TranspilerError 'HighLevelSynthesis is unable to synthesize "measure"'
True
```

**No seed.** Without `seed_simulator`, two runs of the same Bell circuit give
`{'00': 1963, '11': 1871, '01': 131, '10': 131}` and then
`{'00': 1952, '11': 1898, '01': 124, '10': 122}`. A test that compares counts to
fixed numbers needs the seed; a test that checks a property should allow for the
shot noise instead.

```exercise
bell-fake-backend
noiseless-run
noise-mitigation
schmidt-ranks
```

## To think about

- In your own words: why does IBM recommend simulating locally and running on
  hardware, if a noisy simulator already looks like the QPU?
- A fake backend carries the noise of a real QPU's snapshot. What can still
  differ when you run on that QPU today?
- A 100-qubit GHZ runs in under a second with MPS. Which change to the circuit
  would make the same 100 qubits impossible, without adding a single qubit?
- Mitigation raised the standard error by 14%. When would you rather keep the
  biased, tighter estimate?

## Summary

- In local mode you pass a fake backend or an `AerSimulator` as `mode`.
- Fake backends imitate real QPUs: map, basis gates and the snapshot's noise.
- Since `qiskit-ibm-runtime` 0.50, client-side mitigation can also be tested
  locally.
- `statevector` costs $16 dot 2^n$ bytes whatever the circuit does;
  `matrix_product_state` costs what the Schmidt ranks allow; `stabilizer` runs
  only Clifford gates.
- Check `result.success`: a method that cannot run a gate does not raise.
- Cloud simulators were retired on May 15, 2024: simulate locally, run on
  hardware.

To go further on your own:

- Repeat the mitigation test with `FakeBelemV2` and a 5-qubit GHZ, measuring
  $chevron.l Z_0 Z_4 chevron.r$.
- Try `AerSimulator(method="matrix_product_state")` with a 60-qubit GHZ.
- Original guides:
  [local-testing-mode](https://quantum.cloud.ibm.com/docs/en/guides/local-testing-mode),
  [local-simulators](https://quantum.cloud.ibm.com/docs/en/guides/local-simulators).
