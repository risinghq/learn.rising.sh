# Clifford circuits: simulating hundreds of qubits

There is a restricted class of circuits that a classical computer simulates
efficiently: stabilizer circuits, or Clifford circuits. With them you reach
hundreds or thousands of qubits, far beyond the limit of about 50 of the state
vector.

You need the previous lessons of the unit and Qiskit Aer, which already comes
with `rising`.

## What is Clifford

One definition: circuits that only use `cx`, `h`, `s` and measurements. With `h`
and `s` you build the Pauli rotations with angles that are multiples of $pi /
2$, up to a global phase, so these count too:

$$
R_(x , y , z) ( theta ) , quad theta in lr({0 , thick inline((pi)/2) , thick pi , thick inline((3 pi)/2)})
$$

They are central circuits in quantum error correction.

**Think.** A circuit has `h(0)`, `rz(π/4, 0)` and `cx(0, 1)`. Can you simulate
it with the `stabilizer` method?

<details data-kind="written" data-id="rz-not-clifford">
<summary>Answer</summary>

No: $pi / 4$ is not a multiple of $pi / 2$, so `rz(π/4)`, like the `t` gate, is
not Clifford and the simulator rejects it. For a few `t` gates there is the
`extended_stabilizer` method, which is approximate.

- Answers no.
- Says `rz(π/4)` is not Clifford because the angle is not a multiple of π/2.
- Names `extended_stabilizer` as the approximate option for a few `t` gates.

</details>

## What they are for

Suppose you run a hundred-qubit circuit on a quantum computer. How do you know
whether it behaved well? Simulating it by brute force is impossible. But if you
modify it to be Clifford, you can simulate it and compare: if the hardware
reproduces the Clifford version well, you gain confidence in the original
experiment.

## How the simulator stores the state

A state vector stores $2^n$ amplitudes. The stabilizer method stores a list of
Pauli strings that leave the state unchanged. $| 000 chevron.r$ is unchanged by
$Z$ on any one qubit, so its list is $I I Z$, $I Z I$ and $Z I I$. Three strings
are enough because $n$ independent strings fix an $n$-qubit state.

Each string costs two bits per qubit, an X bit and a Z bit, plus one sign bit.
Aer also keeps $n$ helper rows, the destabilizers, that make measurement fast.
That table of $2 n$ rows is the tableau:

$$
2 n ( 2 n + 1 ) " bits" quad "against" quad 2^n " amplitudes"
$$

A Clifford gate turns every Pauli string into another Pauli string, so the
simulator rewrites each row in place and never grows the table. Step through the
circuit. The strings are in Qiskit order, qubit 0 on the right.

```figure
stabilizer-tableau
```

At step 5 the `h` on qubit 2 meets a $Y$ and the sign flips: $H Y H = - Y$. The
last gate, `t`, is not Clifford. It turns $X$ into $(X + Y) \/ sqrt(2)$, a sum
of two strings, and no single row can hold that. Each `t` can double the number
of strings to track. That is why the `extended_stabilizer` method slows down
with every `t` you add.

## Five hundred qubits

An `efficient_su2` of 500 qubits is impossible to simulate in general. But it
has parameters: if all the angles are multiples of $pi / 2$, the circuit is
Clifford.

### Before you simulate, bet

We sample it 1024 times with Aer's `stabilizer` method. Among those 1024 strings
of 500 bits, how many will be distinct?

1. Two: only `0...0` and `1...1`.
2. A few dozen.
3. All 1024: every one distinct.
4. None: the simulator fails.

```python
import numpy as np
from qiskit.circuit.library import efficient_su2
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_aer import AerSimulator
from qiskit_aer.primitives import SamplerV2 as Sampler

circuit = efficient_su2(500)
measured = circuit.copy()
measured.measure_all()
rng = np.random.default_rng(1234)
params = rng.choice([0, np.pi / 2, np.pi, 3 * np.pi / 2], size=circuit.num_parameters)

sampler = Sampler(seed=1, options=dict(backend_options=dict(method="stabilizer")))
pm = generate_preset_pass_manager(1, AerSimulator(method="stabilizer"))
counts = sampler.run([(pm.run(measured), params)]).result()[0].data.meas.get_counts()
print(len(counts), len(next(iter(counts))))
```

```text
1024 500
```

<details>
<summary>Result</summary>

It was option 3: all 1024 strings are distinct, each of 500 bits, in about 12
seconds on a laptop. A Clifford state can have an enormous distribution, not
just two strings like a GHZ. The state vector would have asked for $2^500$
amplitudes.

</details>

Aer's `SamplerV2` takes the method through `backend_options`, and the circuit is
transpiled for the simulator with `generate_preset_pass_manager`.

## Noise, Pauli only

The stabilizer simulator also supports noise, but only channels that are
mixtures of Paulis: the depolarizing error, Pauli errors, reset and readout
errors. A Kraus channel such as amplitude damping cannot be written that way and
Aer rejects it with an `AerError`.

This model adds a 2% depolarizing error to each `cx` and a 5% flip on each
measured bit. On a 20-qubit GHZ:

```python
from qiskit import QuantumCircuit
from qiskit_aer.noise import NoiseModel, depolarizing_error, ReadoutError

noise_model = NoiseModel()
noise_model.add_all_qubit_quantum_error(depolarizing_error(0.02, 2), ["cx"])
noise_model.add_all_qubit_readout_error(ReadoutError([[0.95, 0.05], [0.05, 0.95]]))

ghz = QuantumCircuit(20)
ghz.h(0)
for k in range(19):
    ghz.cx(k, k + 1)
ghz.measure_all()
pm = generate_preset_pass_manager(1, AerSimulator(method="stabilizer"))

ideal = Sampler(seed=1, options=dict(backend_options=dict(method="stabilizer")))
print(ideal.run([pm.run(ghz)], shots=1024).result()[0].data.meas.get_counts())

noisy = Sampler(
    seed=1, options=dict(backend_options=dict(method="stabilizer", noise_model=noise_model))
)
counts = noisy.run([pm.run(ghz)], shots=1024).result()[0].data.meas.get_counts()
print(
    len(counts),
    "distinct strings; the two most frequent:",
    sorted(counts.items(), key=lambda kv: -kv[1])[:2],
)
```

```text
{'11111111111111111111': 506, '00000000000000000000': 518}
382 distinct strings; the two most frequent: [('00000000000000000000', 155), ('11111111111111111111', 132)]
```

Without noise only the two perfect strings come out. With noise 382 distinct
ones appear, but the two perfect ones still win.

## Stabilizer Estimator

`Estimator` works the same way. We compute the expectation value of $Z$ on each
of the 500 qubits of the previous circuit. Because of the structure of
stabilizer states, each expectation value of a Pauli is $- 1$, $0$ or $+ 1$:

$$
chevron.l P chevron.r in { - 1 , thin 0 , thin + 1 }
$$

```python
from qiskit.quantum_info import SparsePauliOp
from qiskit_aer.primitives import EstimatorV2 as Estimator

estimator = Estimator(options=dict(backend_options=dict(method="stabilizer")))
pub = (pm.run(circuit), SparsePauliOp("Z" * 500), params)
print(float(estimator.run([pub]).result()[0].data.evs))
```

```text
0.0
```

## What each shot costs

The table stays small, but each shot measures all $n$ qubits, and each
measurement can rewrite up to $2 n$ rows of $2 n$ bits. Sampling pays that for
every shot. The Estimator reads $chevron.l P chevron.r$ from the tableau once
and takes no shots. A GHZ state measured on a laptop:

| Qubits | 1 shot  | 1024 shots | Per shot | Estimator |
| ------ | ------- | ---------- | -------- | --------- |
| 100    | 0.004 s | 0.25 s     | 0.24 ms  | 0.004 s   |
| 500    | 0.028 s | 16 s       | 16 ms    | 0.013 s   |
| 1000   | 0.134 s | 115 s      | 113 ms   | 0.033 s   |

Ten times the qubits cost 470 times as much per shot: close to $n^3$, since each
shot has $n$ measurements of $O(n^2)$ each. Memory stayed between 211 and 228 MB
at every size, most of it Python and Qiskit. When you need an expectation value,
ask the Estimator: at 1000 qubits it answers in 0.033 s, where 1024 shots take
two minutes.

```python
wide = QuantumCircuit(1000)
wide.h(0)
for k in range(999):
    wide.cx(k, k + 1)
print(float(estimator.run([(pm.run(wide), SparsePauliOp("Z" * 1000))]).result()[0].data.evs))
```

```text
1.0
```

## What goes wrong

The stabilizer method refuses a circuit rather than approximate it. Three ways
to hit that:

```python
from qiskit_aer import AerError
from qiskit_aer.noise import amplitude_damping_error


def attempt(sampler, circuit):
    try:
        sampler.run([circuit], shots=16).result()
        return "ran"
    except AerError as error:
        return str(error).split("contains ")[1].split(" for")[0].strip()


nearly = QuantumCircuit(1)
nearly.h(0)
nearly.rz(np.pi / 2 + 1e-9, 0)
nearly.measure_all()
print("rz(π/2 + 1e-9):", attempt(ideal, pm.run(nearly)))

raw = efficient_su2(3, reps=1)
raw.measure_all()
print("untranspiled:", attempt(ideal, raw.assign_parameters([0.0] * raw.num_parameters)))

damping = NoiseModel()
damping.add_all_qubit_quantum_error(amplitude_damping_error(0.01), ["h"])
leaky = Sampler(options=dict(backend_options=dict(method="stabilizer", noise_model=damping)))
print("amplitude damping:", attempt(leaky, pm.run(ghz)))
```

```text
rz(π/2 + 1e-9): invalid parameters
untranspiled: invalid instructions {"gates": {ry}}
amplitude damping: invalid instructions {"instructions": {kraus}}
```

- **An angle that is almost a multiple of $pi / 2$.** An angle computed in
  floating point can land $10^(-9)$ off. The transpiler does not round it and
  Aer rejects it. Round angles to the nearest multiple of $pi / 2$ yourself
  before you build the circuit.
- **A circuit that was not transpiled.** `efficient_su2` is built from `ry` and
  `rz`. Even with every angle at 0, Aer does not accept `ry` until the
  transpiler rewrites it in `h`, `s` and `sdg`.
- **Noise that is not Pauli.** Amplitude damping becomes a `kraus` instruction,
  and the method has no row for it. Replace it with a depolarizing or Pauli
  error of similar strength, or switch to a method that holds a density matrix
  and a few qubits.

```exercise
ghz-100
clifford-rz
to-clifford
pauli-through-gates
```

## To think about

- Why can a rotation of $pi / 2$ be simulated with five hundred qubits and one
  of $pi / 4$ cannot, with the same method?
- Your QPU reproduces the Clifford version of a 100-qubit circuit well. What do
  you know about the original circuit from that, and what do you not know?
- A circuit has 1000 qubits and you want $chevron.l Z_0 Z_1 chevron.r$ to three
  decimals. Would you sample or use the Estimator, and how many shots would
  sampling need?
- A circuit has 40 `t` gates. Each can double the strings the simulator tracks.
  How does that compare with the $2^n$ amplitudes of a 40-qubit state vector?

## Summary

- A Clifford circuit uses `h`, `s`, `cx` and measurements. Rotations with angles
  that are multiples of $pi / 2$ count too.
- The simulator stores a tableau of Pauli strings, $O(n^2)$ bits, and each gate
  rewrites its rows in place.
- Memory stays small, but sampling costs close to $n^3$ per shot. The Estimator
  answers an expectation value without shots.
- In Aer you ask for it with `method="stabilizer"`. It takes only Pauli noise,
  exact multiples of $pi / 2$ and a transpiled circuit.
- It serves to verify hardware and it is central to error correction.

To go further on your own:

- Simulate a 1000-qubit GHZ with `method="stabilizer"` and check that only
  `0...0` and `1...1` appear.
- Add a `t` gate to the circuit and try `method="extended_stabilizer"`.
- Original guide:
  [simulate-stabilizer-circuits](https://quantum.cloud.ibm.com/docs/en/guides/simulate-stabilizer-circuits).
