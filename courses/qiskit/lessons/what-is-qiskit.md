# What is Qiskit

"Qiskit" can mean several things. This page sorts out the map: the open source
SDK, IBM's compute service and the ecosystem around them.

You need to have installed `rising` with its `web` extra, which brings Qiskit.

## It is not a single package

At the center is the **SDK**: the `qiskit` package, which is open source. With
it you build circuits, transform them and run them on simulators.

The **IBM Quantum Compute Service** runs circuits on IBM's quantum processors,
in the cloud. Your program talks to it through the `qiskit-ibm-runtime` package.
It used to be called Qiskit Runtime.

Around them there is an **ecosystem** of projects that connect with Qiskit
without being part of it.

## The SDK modules

Five modules cover almost everything you will do:

| Module                   | What it is for                                   |
| ------------------------ | ------------------------------------------------ |
| `qiskit.circuit`         | build circuits: registers, gates, parameters     |
| `qiskit.circuit.library` | ready-made gates and circuits                    |
| `qiskit.quantum_info`    | states, operators and channels, computed exactly |
| `qiskit.transpiler`      | adapt and optimize circuits for a real QPU       |
| `qiskit.primitives`      | Sampler and Estimator: run circuits              |

This example uses three modules: the library to build a Bell state gate by gate,
`quantum_info` to compute its exact state and the transpiler to rewrite it in
the `rz`, `sx` and `cz` gates of an imaginary device on a line.

```python
from qiskit import QuantumCircuit
from qiskit.circuit.library import CXGate, HGate
from qiskit.quantum_info import Statevector
from qiskit.transpiler import CouplingMap, generate_preset_pass_manager

qc = QuantumCircuit(2)
qc.append(HGate(), [0])
qc.append(CXGate(), [0, 1])

state = Statevector(qc)
print({str(k): round(float(v), 4) for k, v in state.probabilities_dict().items()})

pm = generate_preset_pass_manager(
    optimization_level=1,
    basis_gates=["rz", "sx", "cz"],
    coupling_map=CouplingMap.from_line(qc.num_qubits),
)
print(dict(pm.run(qc).count_ops()))
```

```text
{'00': 0.5, '11': 0.5}
{'rz': 6, 'sx': 3, 'cz': 1}
```

`append` adds a gate on the qubits you name. `probabilities_dict` gives the
exact probability of each string, without simulating measurements. The
transpiler rewrote the circuit with the three basis gates you asked for.

## Observables and expectation values

An observable is written as a Pauli string: one character per qubit, the letter
where it acts and `I` where it does not. Qubit 0 is the rightmost character:
`"IZ"` is $Z$ on qubit 0 and the identity on qubit 1.

With `quantum_info` the expectation value of an observable is exact:

```python
from qiskit.quantum_info import SparsePauliOp

z0 = SparsePauliOp("IZ")
zz = SparsePauliOp("ZZ")
xx = SparsePauliOp("XX")
print(round(state.expectation_value(zz).real, 4))
print(round(state.expectation_value(xx).real, 4))
print(round(state.expectation_value(z0).real, 4))
```

```text
1.0
1.0
0.0
```

The Bell state gives 1 for $Z Z$ and for $X X$: the two qubits agree in both
bases, something two loaded coins cannot imitate. Each qubit on its own, in
contrast, gives 0 for $Z$: its result is random.

**Think.** You want the exact expectation value of an observable on a state,
without simulating measurements. Which module computes it?

<details data-kind="written" data-id="exact-expectation">
<summary>Answer</summary>

`qiskit.quantum_info`. The transpiler transforms circuits, the library builds
them and `qiskit-ibm-runtime` sends jobs to IBM hardware. None of the three
computes with states.

- Names `qiskit.quantum_info`.
- Says the transpiler, the circuit library and the IBM client do not compute
  with states.

</details>

### Before you see the service, bet

IBM offers three ways to send work: a single job (`job`), a session (`session`,
for iterative workloads) and a batch (`batch`, to send everything at once). One
of them is not available on the free plan, the Open plan. Which one do you think
it is?

<details>
<summary>Result</summary>

The session. With the Open plan you can send single jobs and batches, but not
sessions.

</details>

## IBM Quantum Compute Service

The service runs your circuits on real quantum processors. It does more than run
them: it adds classical and quantum resources to return better results, with
error suppression, such as dynamical decoupling, and mitigation, such as
zero-noise extrapolation (ZNE) or readout correction (TREX).

Is it all open source? Not all of it. The software that runs your program on the
device, including mitigation, is closed. The `qiskit-ibm-runtime` client, the
SDK that runs on the server and part of the mitigation software are open.

Everything is managed from IBM Quantum Platform: users, plans, jobs. To run you
create an **instance**, and each instance has an identifier, the **CRN** (Cloud
Resource Name), which you need to send jobs.

## The ecosystem

Outside the SDK there are projects that extend Qiskit:

- **Qiskit Aer**: simulators with realistic noise models, maintained by IBM.
- **mthree**: readout error mitigation.
- **qBraid**: quantum job management across platforms.

Qiskit **addons** are something else: modular research tools to design
algorithms at utility scale. And to compare software performance, IBM publishes
**Benchpress**, the package of more than a thousand tests it uses to measure the
SDK.

## Serverless and Functions

Qiskit Serverless runs workloads that mix classical and quantum resources. It
parallelizes pre- and post-processing, keeps long jobs in the cloud even if you
turn off your laptop and deploys reusable programs.

Qiskit Functions are ready-made services. Circuit functions take abstract
circuits and observables, and handle transpiling, error suppression and
mitigation. Application functions cover the whole flow, with inputs and outputs
from the domain, such as an optimization problem. They are available for the
Premium, Flex and On-Prem plans.

**Think.** You only want to simulate small circuits on your computer, with no
IBM account. What is the minimum you need to install?

<details data-kind="written" data-id="minimum-install">
<summary>Answer</summary>

Only `qiskit`. The SDK ships primitives that compute the exact state and sample
from it. The IBM client is only needed to use its QPUs, and the catalog or
Serverless are for workloads in the cloud.

- Names `qiskit` alone.
- Says its primitives compute the exact state and sample from it.
- Says the IBM client is needed only for QPUs.

</details>

## How far a laptop takes you

`Statevector` keeps one complex amplitude for each bit string: $2^n$ amplitudes
of 16 bytes for $n$ qubits. Each extra qubit doubles the memory, and at least
doubles the time.

```python
for n in [10, 20, 30, 40, 50]:
    print(n, f"{16 * 2**n:.1e} bytes")
```

```text
10 1.6e+04 bytes
20 1.7e+07 bytes
30 1.7e+10 bytes
40 1.8e+13 bytes
50 1.8e+16 bytes
```

Thirty qubits already fill the memory of a 16 GB laptop. Forty need about a
thousand such laptops, and fifty a million. A faster machine does not change
this: twice the memory buys one more qubit.

So the exact tools in `quantum_info` have two uses. They solve small problems
completely, and they check a small version of a circuit that you will later run
on more qubits than any simulator of this kind can hold. Other simulators go
further, but only on circuits with some structure: few gates that are not
Clifford, or little entanglement.

## What goes wrong

**You simulate a circuit that measures.** A `Statevector` is a pure state, and a
measurement does not leave one that can be written down in advance:

```python
from qiskit.exceptions import QiskitError

measured = qc.copy()
measured.measure_all()
try:
    Statevector(measured)
except QiskitError as error:
    print(error.message)

print(Statevector(measured.remove_final_measurements(inplace=False)) == state)
```

```text
Cannot apply instruction with classical bits: measure
True
```

Build the circuit without measurements and add them to the copy you will sample,
or take the final ones off with `remove_final_measurements`.

**You follow an old tutorial.** Code that starts with
`from qiskit import Aer, execute` was written before Qiskit 1.0, in 2024. Both
names are gone and the import fails. Aer is now the separate package
`qiskit_aer`, and the primitives replaced `execute`. Check the date of an
example before you try to repair it.

**You read the Pauli string from the left.** `"ZI"` acts on qubit 1, not on
qubit 0. Nothing fails: you get the correct value of another observable. A Bell
state hides the error, because both qubits behave the same. Test your order on a
state that tells them apart, such as $X$ on qubit 0 alone.

```exercise
bell-by-modules
z-on-qubit-0
exact-expectation
largest-statevector
```

## To think about

- Explain in your own words the difference between the `qiskit` SDK and the IBM
  Quantum Compute service. What would you install for each?
- Think of a problem that interests you, such as chemistry or optimization.
  Which part of the map would you use: only the SDK, an addon or a Function?
  Why?

## Summary

- **SDK** `qiskit`: `circuit`, `circuit.library`, `quantum_info`, `transpiler`,
  `primitives`.
- **IBM Quantum Compute**: QPUs, error suppression and mitigation; `job`,
  `session` and `batch` modes.
- **Ecosystem and addons**: Aer, mthree, qBraid and research tools.
- **Serverless** and **Functions**: complete flows in the cloud.

To go further on your own:

- Explore the ecosystem catalog at
  [qiskit.github.io/ecosystem](https://qiskit.github.io/ecosystem/) and pick a
  project that interests you.
- Read IBM's principles of
  [responsible quantum computing](https://quantum.cloud.ibm.com/docs/en/responsible-quantum-computing).
- Original guides: [index](https://quantum.cloud.ibm.com/docs/en/guides/) ·
  [tools-intro](https://quantum.cloud.ibm.com/docs/en/guides/tools-intro) ·
  [compute-services](https://quantum.cloud.ibm.com/docs/en/guides/compute-services).
