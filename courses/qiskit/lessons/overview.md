# Overview of noise management

A quantum circuit defines an ideal evolution, but the physical device does not
reproduce it exactly. This unit covers the tools that reduce that difference:
suppression, mitigation, noise learning and postselection.

You need to know how to build a noise model in Aer, as in the `NoiseModel`
lesson.

## The ideal result and the one we measure

If the circuit prepares a Bell state, in the ideal case we only measure `00` or
`11`, with equal probability. On a real computer other outcomes also appear:
noise moved some of the measurements.

Managing noise means reducing that difference. There is no single universal fix:
some techniques change how the circuit runs, others combine several runs and
others discard suspicious samples.

## Where do the errors come from?

Noise groups several physical and readout phenomena:

| Source             | What you observe                                     |
| ------------------ | ---------------------------------------------------- |
| Gates              | the operation drifts from the ideal one              |
| Readout            | a different bit is recorded                          |
| Waiting            | decoherence during idle intervals                    |
| Coupling and drift | neighboring qubits and calibration change the result |

Two-qubit gates are usually especially sensitive. And the device changes over
time: a calibration describes a moment, not a permanent truth.

## Four ways to respond

- **Suppress**: reduce how much error builds up during the run, for example by
  inserting pulses in the waits or randomizing the gates.
- **Mitigate**: run variants and combine their results to estimate a less biased
  one.
- **Learn**: measure how the device behaves, to guide a mitigation.
- **Postselect**: discard the samples that fail certain checks.

**Think.** You want to turn coherent errors, which are hard to model, into a
simpler Pauli channel. Which technique fits that idea?

<details data-kind="written" data-id="coherent-to-pauli">
<summary>Answer</summary>

Pauli twirling: it randomizes the gates and reshapes the structure of the noise.
It does not remove every source of error.

- Names Pauli twirling.
- Says it randomizes the gates and turns the noise into a Pauli channel.
- Notes that it reshapes the noise and does not remove errors.

</details>

## Precision costs too

The techniques buy quality with resources: more variants usually mean more
circuits, more shots and more processor time. A corrected estimate can reduce
bias, but it does not remove statistical uncertainty.

And there is a fundamental limit: if noise already makes the circuit's results
almost random, no extrapolation can rebuild information that was lost. It is
best to first design and compile a reasonable circuit: less depth and fewer
two-qubit gates help before you mitigate.

### Place a bet before measuring the noise

Let us put a number on the noise. We prepare the Bell state in a simulator with
a simple model: each CNOT has a 1% depolarizing error and each readout is wrong
2% of the time. We measure 4000 shots. How many will be `01` or `10`?

1. None: the circuit is correct.
2. About 40 (1%).
3. About 170 (4%).
4. About 800 (20%).

<details data-answer="3">
<summary>Result</summary>

Option 3: there are 173 wrong shots, 4.3%. It is not the 1% of the CNOT: the
gate error and the readout errors of both qubits add up.

</details>

```python
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError, depolarizing_error

model = NoiseModel()
model.add_all_qubit_quantum_error(depolarizing_error(0.01, 2), ["cx"])
model.add_all_qubit_readout_error(ReadoutError([[0.98, 0.02], [0.02, 0.98]]))

bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
bell.measure_all()

sim = AerSimulator(noise_model=model, seed_simulator=7)
counts = sim.run(bell, shots=4000).result().get_counts()
print(dict(sorted(counts.items())))
print(f"wrong shots: {(counts['01'] + counts['10']) / 4000:.1%}")
```

```text
{'00': 1912, '01': 79, '10': 94, '11': 1915}
wrong shots: 4.3%
```

### How the error grows with depth

One CNOT is not a real workload. We pad the Bell circuit with pairs of CNOTs,
which cancel in the ideal case, so the right answer stays `00` or `11` while the
gate count grows:

```python
def deep_bell(n_cx):
    qc = QuantumCircuit(2)
    qc.h(0)
    qc.cx(0, 1)
    for _ in range((n_cx - 1) // 2):
        qc.cx(0, 1)
        qc.cx(0, 1)
    qc.measure_all()
    return qc


def wrong_fraction(counts):
    return (counts.get("01", 0) + counts.get("10", 0)) / sum(counts.values())


sim = AerSimulator(noise_model=model, seed_simulator=7)
for n_cx in (1, 11, 51, 201):
    counts = sim.run(deep_bell(n_cx), shots=4000).result().get_counts()
    print(f"{n_cx:>3} CNOTs: {wrong_fraction(counts):.1%} wrong")
```

```text
  1 CNOTs: 4.3% wrong
 11 CNOTs: 9.2% wrong
 51 CNOTs: 22.8% wrong
201 CNOTs: 44.0% wrong
```

A simple count predicts these numbers. Each depolarizing error replaces the
state with a fully random one, which lands on a wrong outcome half the time. The
state survives $m$ gates with probability $0.99^m$. The readout then flips
exactly one of the two bits with probability $r = 2 dot 0.02 dot 0.98 = 0.039$.
Together:

$$
"wrong" = r + (1 - 2 r) dot inline(1/2) (1 - 0.99^m)
$$

This gives 4.4%, 8.7%, 22.4% and 43.9%, within shot noise of the simulation. Two
things follow. The readout share is fixed, so it dominates shallow circuits and
the gate share dominates deep ones. And the wrong fraction tends to 50%, not
100%: past a few hundred gates the output is a coin flip, and the coin carries
no trace of the circuit. That is the limit from the previous section, in
numbers.

**Think.** Another circuit should give its four outcomes a quarter of the time
each. You run it on a noisy processor and that is what comes out. What does it
tell you about the noise?

<details data-kind="written" data-id="uniform-hides-noise">
<summary>Answer</summary>

Nothing. A processor that has lost the state completely also gives the four
outcomes a quarter of the time each. To measure the noise you need a circuit
whose right answer is concentrated in a few outcomes, like the Bell state, or
another observable whose ideal value is not zero.

- Says the result tells you nothing about the noise.
- Says a fully random state gives the same counts.
- Proposes a circuit or an observable whose ideal answer noise would change.

</details>

## Simulating is not measuring the QPU

A noisy simulation is useful for experimenting, but it answers a different
question. In Aer you choose a model and see how that model affects the circuit.
On a QPU there is noise, calibration, drift and effects that your simulator may
not include.

Simulation is for debugging and comparing hypotheses, not for promising that a
mitigation will give the same improvement on hardware. The next lessons show the
service's tools and when to use them.

To say how far a measured distribution is from the ideal one, use the total
variation distance:

$$
"TV" ( a , b ) = inline(1/2) sum_x lr(|p_a ( x ) - p_b ( x )|)
$$

## What goes wrong

**The transpiler deletes the padding.** `deep_bell(51)` has 51 CNOTs. Pass it
through `transpile` at `optimization_level=1` and the pairs cancel:

```python
from qiskit import transpile

compiled = transpile(deep_bell(51), sim, optimization_level=1, seed_transpiler=1)
print(deep_bell(51).count_ops()["cx"], "->", compiled.count_ops()["cx"])
counts = sim.run(compiled, shots=4000).result().get_counts()
print(f"{wrong_fraction(counts):.1%} wrong")
```

```text
51 -> 1
4.3% wrong
```

The circuit went back to 4.3%, and the experiment no longer measures what you
meant to measure. Any study that adds gates on purpose, like the gate folding of
zero-noise extrapolation, must stop the optimizer from removing them. Count the
gates after compiling, not before.

**A small TV distance can be pure shot noise.** Even a perfect simulator does
not give TV zero. Sample the ideal Bell state, compare it with the exact 50/50
and average over many runs: 100 shots give TV 0.040, 1000 give 0.013, 4000 give
0.006 and 100,000 give 0.001. The floor falls as $1 / sqrt(N)$. Two techniques
whose TV differs by 0.005 at 4000 shots are tied until you repeat the run with
other seeds.

```exercise
noisy-bell
more-cx-noise
tv-distance
```

## Summary

- Noise comes from the gates, the readout, the waits and the interaction between
  qubits; it also drifts over time.
- Suppressing changes the run; mitigating combines results; learning
  characterizes the noise; postselecting filters samples.
- Each technique adds cost and none recovers information the circuit lost
  completely.
- Gate error compounds as $( 1 - p )^m$ and readout adds a fixed share: with 1%
  per CNOT, 51 CNOTs gave 22.8% wrong shots and 201 gave 44%, close to a coin.
- Count gates after compiling, and compare a TV difference with the shot-noise
  floor before you trust it.
- Simulating with noise helps you explore, but it does not replace a measurement
  on hardware.

To go further on your own:

- Take a circuit you already know and write down whether your goal is to improve
  an expectation value, a distribution of samples or the wait time of a qubit.
- Original guide:
  [error-mitigation-overview](https://quantum.cloud.ibm.com/docs/en/guides/error-mitigation-overview).
