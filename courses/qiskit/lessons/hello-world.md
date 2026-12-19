# Hello world on a quantum processor

You will run your first program on a quantum processor: a Bell state measured
with `Estimator` instead of counts. Everything on this page also runs on a
simulated copy of the processor, with no account and no key.

You need to know how to build and transpile a circuit and how to write
observables with `SparsePauliOp`, from the earlier units.

## The service

On hardware, access goes through `QiskitRuntimeService`, which uses the
credentials you saved once. `least_busy` returns the least busy real processor.

```python no-run
from qiskit_ibm_runtime import QiskitRuntimeService

service = QiskitRuntimeService()
backend = service.least_busy(simulator=False, operational=True)
```

If you connect through a proxy you need `qiskit-ibm-runtime` 0.44 or later.

On this page the backend is `FakeBelemV2`, a noisy copy of a real processor that
runs on your computer. When you have an account, only that line changes.

## The program

It has the usual four steps: map, optimize, execute and post-process.

```python
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.executor_estimator import Estimator
from qiskit_ibm_runtime.fake_provider import FakeBelemV2

# 1. Map
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
labels = ["IZ", "IX", "ZI", "XI", "ZZ", "XX"]
observables = [SparsePauliOp(label) for label in labels]

# 2. Optimize
backend = FakeBelemV2()  # on hardware: service.least_busy(...)
pm = generate_preset_pass_manager(backend=backend, optimization_level=1, seed_transpiler=42)
isa_circuit = pm.run(qc)
mapped = [obs.apply_layout(isa_circuit.layout) for obs in observables]
```

`IZ`, `ZI` and their cousins with `X` measure a single qubit. `ZZ` is short for
the tensor product $Z times.o Z$: it measures $Z$ on both qubits at once and
reports the correlation between them. `apply_layout` rewrites each observable
over the physical qubits that the transpiler chose.

```python
# 3. Execute
estimator = Estimator(mode=backend)
estimator.options.resilience_level = 1
estimator.options.default_shots = 5000
estimator.options.simulator.seed_simulator = 7
job = estimator.run([(isa_circuit, mapped)])
```

`resilience_level=1` turns on readout error mitigation, and `default_shots` sets
the shots. `run` returns a job. On hardware, `job.job_id()` saves its identifier
so you can fetch the result later, because the job waits in a queue.

### Before you read the result, bet

For the Bell state, what is $chevron.l Z Z chevron.r$? And $chevron.l I Z
chevron.r$, which measures a single qubit? Remember that $Z$ is $+ 1$ if the bit
comes out 0 and $- 1$ if it comes out 1.

<details>
<summary>Result</summary>

The four single-qubit observables give zero: each qubit, on its own, is
completely random. But `XX` and `ZZ` give almost one: the correlations are
perfect, apart from noise. That is the signature of entanglement.

</details>

```python
# 4. Post-process
values = job.result()[0].data.evs
print(dict(zip(labels, values.round(2).tolist())))
```

```text
{'IZ': -0.0, 'IX': 0.02, 'ZI': 0.0, 'XI': 0.02, 'ZZ': 0.96, 'XX': 0.97}
```

## The signature of entanglement

If the state is entangled, the expected value of the product is not the product
of the expected values:

$$
chevron.l Z_1 Z_0 chevron.r != chevron.l Z_1 chevron.r chevron.l Z_0 chevron.r
$$

Here the left side is almost 1 and the right side is $0 dot 0 = 0$. That alone
is not enough. Two rigged coins that always land the same way also give
$chevron.l Z Z chevron.r = 1$ with each coin at 0:

```python
from qiskit.quantum_info import DensityMatrix

coins = DensityMatrix(
    (DensityMatrix.from_label("00").data + DensityMatrix.from_label("11").data) / 2
)
for label in ("ZZ", "XX"):
    print(label, round(float(coins.expectation_value(SparsePauliOp(label)).real), 2))
```

```text
ZZ 1.0
XX 0.0
```

The coins agree in $Z$ and say nothing in $X$. Without entanglement you cannot
have both. The bound is

$$
abs(chevron.l X X chevron.r) + abs(chevron.l Z Z chevron.r) <= 1
$$

for every state that is not entangled. For two independent qubits it follows
from the length of each Bloch vector: $abs(x_1 x_0) + abs(z_1 z_0) <= 1$ because
$x^2 + z^2 <= 1$ for each one. A random mixture of such states is an average, so
it cannot pass the bound either.

Your run gives a number to compare with 1, and `stds` says how sure you are:

```python
import numpy as np

data = job.result()[0].data
total = abs(data.evs[4]) + abs(data.evs[5])
error = np.hypot(data.stds[4], data.stds[5])
print(f"{total:.2f} +- {error:.3f}, {(total - 1) / error:.0f} standard errors above 1")
```

```text
1.92 +- 0.014, 67 standard errors above 1
```

That is the result to report: not "the values look close to 1", but how far the
sum is above the limit, measured in its own error.

**Think.** A two-qubit state gives $chevron.l Z_0 chevron.r = 0$, $chevron.l Z_1
chevron.r = 0$ and $chevron.l Z_1 Z_0 chevron.r = 0$. Is it entangled?

<details data-kind="written" data-id="zero-correlation">
<summary>Answer</summary>

It does not have to be: $| + + chevron.r$ gives exactly that, because each qubit
is $+ 1$ or $- 1$ with equal probability and independently. With zero
correlation, the two results share no information.

- Says it is not necessarily entangled.
- Gives a counterexample, such as $| + + chevron.r$.
- Explains that zero correlation means the results are independent.

</details>

## What the resilience level buys

The exact value of `ZZ` and of `XX` is 1. Run the same circuit at the three
levels and compare:

```python
for level in (0, 1, 2):
    trial = Estimator(mode=backend)
    trial.options.resilience_level = level
    trial.options.default_shots = 5000
    trial.options.simulator.seed_simulator = 7
    data = trial.run([(isa_circuit, mapped)]).result()[0].data
    print(level, data.evs[4:].round(3), data.stds[4:].round(4))
```

```text
0 [0.821 0.832] [0.0081 0.0079]
1 [0.955 0.969] [0.0112 0.008 ]
2 [0.98  0.987] [0.0091 0.0001]
```

Level 0 is off by almost 0.18 and its error bar says 0.008. The error bar counts
only the randomness of the shots. It does not know that the readout flips bits,
so more shots give you the wrong value with more decimals. Level 1 corrects the
readout, the largest error here. Level 2 also extrapolates the gate noise to
zero.

You pay for it in shots. The six observables need two bases, $X$ and $Z$, so
5,000 shots become:

| Level | What runs                                      |  Shots | At 250 µs each |
| ----: | ---------------------------------------------- | -----: | -------------: |
|     0 | 2 bases × 5,000                                | 10,000 |          2.5 s |
|     1 | 2 bases × 32 random variants × 157, plus 5,024 | 15,072 |          3.8 s |
|     2 | the same at 3 noise levels, plus 5,024         | 35,168 |          8.8 s |

The extra 5,024 shots learn the readout error. `default_shots` is the number for
one basis at one noise level, not for the job.

## At utility scale

Real research uses circuits with more than a hundred qubits and thousands of
gates. The original guide repeats the experiment with a 100-qubit GHZ state and
measures $chevron.l Z_0 Z_i chevron.r$ for $i = 1 , ... , 99$: the correlation
of qubit 0 with each of the others, farther and farther away. On a five-qubit
processor you can see the small version:

```python
n = 5
ghz = QuantumCircuit(n)
ghz.h(0)
for i in range(n - 1):
    ghz.cx(i, i + 1)
labels = ["I" * (n - 1 - i) + "Z" + "I" * (i - 1) + "Z" for i in range(1, n)]
ghz_isa = pm.run(ghz)
mapped = [SparsePauliOp(l).apply_layout(ghz_isa.layout) for l in labels]
values = estimator.run([(ghz_isa, mapped)]).result()[0].data.evs
print(dict(zip(labels, values.round(2).tolist())))
```

```text
{'IIIZZ': 0.94, 'IIZIZ': 0.93, 'IZIIZ': 0.91, 'ZIIIZ': 0.9}
```

Each label has `n` letters: a `Z` on qubits 0 and `i` and an `I` on the others.
Qubit 0 is the rightmost letter. Ideally all the correlations are 1. Here you
can already see them decay with distance.

On hardware, at 100 qubits, they decay with distance: noise builds up along the
chain of CNOTs, and $chevron.l Z_0 Z_99 chevron.r$ comes out much lower than
$chevron.l Z_0 Z_1 chevron.r$. The guide runs it with
`dynamical_decoupling.enable = True` and `sequence_type = "XY4"`, which protects
the qubits while they wait.

These $Z Z$ values alone do not prove that the five qubits are entangled. Five
rigged coins give the same list. You would also need $chevron.l X X X X X
chevron.r$, which is 1 for the GHZ state and 0 for the coins.

## What goes wrong

**You forget `apply_layout` and nothing complains.** If the circuit is smaller
than the processor, the sizes do not match and you get an error. If it has as
many qubits as the processor, the labels are accepted and read the wrong qubits.
Here only qubit 1 is flipped, so its $Z$ must be $- 1$:

```python
flip = QuantumCircuit(5)
flip.x(1)
placed = generate_preset_pass_manager(
    backend=backend, optimization_level=1, initial_layout=[0, 2, 1, 3, 4]
).run(flip)
z1 = SparsePauliOp("IIIZI")
values = estimator.run([(placed, [z1.apply_layout(placed.layout), z1])]).result()[0].data.evs
print("with layout", values[0].round(1), "without", values[1].round(1))
```

```text
with layout -1.0 without 1.0
```

**You send the circuit without transpiling it.** The processor has no `h` gate.
The local copy stops with `unknown instruction: h`, and the service rejects the
job. Always send the output of `pm.run`.

**You trust a tiny error bar from level 2.** In the table above, `XX` at level 2
has an error bar near 0.0001 and is still 0.013 away from 1. That bar comes from
the fit of the extrapolation and assumes the noise follows the chosen curve. It
is not a bound on the real error.

```exercise
bell-six-observables
more-shots
entanglement-witness
ghz-correlations
```

## To think about

- A number without its uncertainty is only half the result. What does `stds` add
  to the expected value that the counts of a `Sampler` do not give you?
- The correlations $chevron.l Z_0 Z_i chevron.r$ decay with distance in the GHZ
  state. Which is worse for your project: more qubits or more Trotter steps?

## Summary

- `service.least_busy(simulator=False, operational=True)` picks a real
  processor. `FakeBelemV2` is its local noisy copy.
- The program follows four steps: map, optimize, execute, post-process.
- `Estimator` with `resilience_level` and `default_shots` runs the job.
  `data.evs` holds the expected values.
- Bell: $chevron.l X chevron.r = chevron.l Z chevron.r = 0$ per qubit, but
  $chevron.l X X chevron.r = chevron.l Z Z chevron.r approx 1$.
- Without entanglement, $abs(chevron.l X X chevron.r) + abs(chevron.l Z Z
  chevron.r)$ cannot pass 1. Report how many standard errors you are above it.
- `stds` measures the randomness of the shots, not the noise of the processor.
  Mitigation reduces the second and costs shots.
- At large scale, noise makes $chevron.l Z_0 Z_i chevron.r$ decay with distance.

To go further on your own:

- Repeat the 5-qubit GHZ state and plot $chevron.l Z_0 Z_i chevron.r$ against
  $i$.
- With an account, change the backend to `service.least_busy(...)` and send the
  job to a real QPU.
- The
  [original IBM guide](https://quantum.cloud.ibm.com/docs/en/guides/hello-world).
