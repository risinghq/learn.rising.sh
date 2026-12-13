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

<details>
<summary>Answer</summary>

Pauli twirling: it randomizes the gates and reshapes the structure of the noise.
It does not remove every source of error.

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

<details>
<summary>Result</summary>

It was option 3: there are 173 wrong shots, 4.3%. It is not the 1% of the CNOT:
the gate error and the readout errors of both qubits add up. That is why a whole
unit on noise is needed.

</details>

## Simulating is not measuring the QPU

A noisy simulation is useful for experimenting, but it answers a different
question. In Aer you choose a model and see how that model affects the circuit.
On a QPU there is noise, calibration, drift and effects that your simulator may
not include.

Simulation is for debugging and comparing hypotheses, not for promising that a
mitigation will give the same improvement on hardware. The next lessons show the
service's tools and when to use them.

## Your turn

Three exercises. Reproduce the noisy Bell and count its wrong shots. Raise the
CNOT error until more than 12% of the samples come out wrong. Write the total
variation distance between the measured distribution and the ideal one, the
number you will use to compare all the techniques in this unit:

$$\mathrm{TV}(a, b) = \tfrac{1}{2} \sum_x \left| p_a(x) - p_b(x) \right|$$

```exercise
noisy-bell
more-cx-noise
tv-distance
```

## To think about

- With a 1% error per CNOT and 2% readout error, the Bell state came out with 4%
  wrong shots. What do you think would happen with a circuit of 50 CNOTs? What
  number would you look at to find out?
- Of the four responses (suppress, mitigate, learn, postselect), which would you
  try first on your Ising chain, and why?

## Summary

- Noise comes from the gates, the readout, the waits and the interaction between
  qubits; it also drifts over time.
- Suppressing changes the run; mitigating combines results; learning
  characterizes the noise; postselecting filters samples.
- Each technique adds cost and none recovers information the circuit lost
  completely.
- Simulating with noise helps you explore, but it does not replace a measurement
  on hardware.

To go further on your own:

- Take a circuit you already know and write down whether your goal is to improve
  an expectation value, a distribution of samples or the wait time of a qubit.
- Original guide:
  [error-mitigation-overview](https://quantum.cloud.ibm.com/docs/en/guides/error-mitigation-overview).
