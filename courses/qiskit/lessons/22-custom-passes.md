# Writing your own passes: the DAG

Inside the transpiler, circuits are not lists of gates. They are directed
acyclic graphs, DAGs. Knowing that representation lets you write your own
passes.

You need the previous lesson: `PassManager` and the passes in
`qiskit.transpiler.passes`.

## Circuits as graphs

There are three kinds of nodes: input nodes, one per qubit and classical bit;
operation nodes, one per instruction; and output nodes. Each edge is a data
flow, a dependency: this operation needs the result of that one.

The advantage over a list is that the DAG shows directly which operations depend
on which, and which ones can be reordered or run in parallel.

## Operations on the DAG

`circuit_to_dag` converts a circuit into a DAG. `op_nodes` returns the operation
nodes. Each has its operation, its qubits and its bits. `apply_operation_back`
adds an operation at the end, and `apply_operation_front` at the start.
`substitute_node_with_dag` replaces a node with a small DAG, keeping the
connections. And `dag_to_circuit` converts back.

This is how the whole transpiler works: circuit to DAG, transformations, DAG to
circuit.

```python
from qiskit import QuantumRegister, ClassicalRegister, QuantumCircuit
from qiskit.converters import circuit_to_dag, dag_to_circuit
from qiskit.circuit.library import HGate, CCXGate

q = QuantumRegister(3, "q")
c = ClassicalRegister(3, "c")
circ = QuantumCircuit(q, c)
circ.h(q[0])
circ.cx(q[0], q[1])
circ.measure(q[0], c[0])
with circ.if_test((c, 2)):
    circ.rz(0.5, q[1])

dag = circuit_to_dag(circ)
print([node.name for node in dag.op_nodes()])
dag.apply_operation_back(HGate(), qargs=[q[0]])
dag.apply_operation_front(CCXGate(), qargs=[q[0], q[1], q[2]])
print(dag_to_circuit(dag).count_ops())
```

```text
['h', 'cx', 'measure', 'if_else']
OrderedDict({'h': 2, 'ccx': 1, 'cx': 1, 'measure': 1, 'if_else': 1})
```

## Two kinds of passes

Passes come in two kinds. In both, what you implement is the `run` method, which
receives the DAG:

- `AnalysisPass`: reads the DAG and writes what it finds out into the
  `property_set`, a shared dictionary. It cannot modify the DAG.
- `TransformationPass`: modifies the DAG and can read the `property_set`, but
  not write to it.

## A Pauli twirling pass

The first pass of our own is Pauli twirling, a technique that randomizes how the
qubits suffer the noise of two-qubit gates, the noisiest ones.

The idea: we surround each gate with two Paulis chosen so that the total effect
is the same. Pauli on the left, gate, Pauli on the right. The valid pairs are
found by trying all the combinations of two-qubit Paulis. In `run` we walk the
nodes, build a small DAG with the Pauli, the gate and the other Pauli, and
replace the original node with that mini DAG:

```python
import numpy as np
from qiskit.dagcircuit import DAGCircuit
from qiskit.circuit.library import CXGate, ECRGate
from qiskit.transpiler import PassManager
from qiskit.transpiler.basepasses import TransformationPass
from qiskit.quantum_info import Operator, pauli_basis


class PauliTwirl(TransformationPass):
    def __init__(self, gates_to_twirl=None):
        super().__init__()
        self.gates_to_twirl = gates_to_twirl or [CXGate(), ECRGate()]
        self.twirl_set = {}
        for gate in self.gates_to_twirl:
            self.twirl_set[gate.name] = [
                (left, right)
                for left in pauli_basis(2)
                for right in pauli_basis(2)
                if (Operator(left) @ Operator(gate)).equiv(Operator(gate) @ right)
            ]

    def run(self, dag):
        classes = tuple(g.base_class for g in self.gates_to_twirl)
        for node in dag.op_nodes():
            if not isinstance(node.op, classes):
                continue
            left, right = self.twirl_set[node.op.name][np.random.randint(16)]
            mini_dag = DAGCircuit()
            reg = QuantumRegister(2)
            mini_dag.add_qreg(reg)
            mini_dag.apply_operation_back(left.to_instruction(), [reg[0], reg[1]])
            mini_dag.apply_operation_back(node.op, [reg[0], reg[1]])
            mini_dag.apply_operation_back(right.to_instruction(), [reg[0], reg[1]])
            dag.substitute_node_with_dag(node, mini_dag)
        return dag
```

## Testing the pass

We put it in a `PassManager` and generate 50 circuits, each with different
random Paulis. Each two-qubit gate ends up between two Paulis. The key check is
that all the circuits implement exactly the same operator as the original.

```python
qc = QuantumCircuit(3)
qc.cx(0, 1)
qc.ecr(1, 2)
qc.ecr(1, 0)
qc.cx(2, 1)
pm = PassManager([PauliTwirl()])
twirled = [pm.run(qc) for _ in range(50)]
print(all(Operator(t).equiv(qc) for t in twirled))
```

```text
True
```

**Calculate.** The validity condition is $P_L \cdot \mathrm{CX} = \mathrm{CX}
\cdot P_R$. There are 16 two-qubit Paulis for $P_L$. How many valid pairs $(P_L,
P_R)$ does the CX have?

<details>
<summary>Answer</summary>

16. For each $P_L$ there is exactly one $P_R = \mathrm{CX}^\dagger P_L
    \mathrm{CX}$, which is another Pauli because the CX is a Clifford gate.

</details>

## A basic mapper

Second example: a very simple routing pass, `BasicSwap`. It walks the DAG layer
by layer. In each layer, the operations act on different qubits. For each
two-qubit gate it checks whether its physical qubits are at distance one in the
coupling map. If not, it finds the shortest path and inserts SWAPs along it,
updating the layout.

### Before you run it, bet

We have a line of 7 qubits and a circuit with a `cx` between qubits 0 and 4, and
another between 6 and 1. How many `swap` gates does it insert in total?

<details>
<summary>Result</summary>

8. The first `cx` needs 3, because there are four hops between 0 and 4. The
   second needs 5, because the first group of SWAPs already moved the states.

</details>

```python
from qiskit.transpiler import Layout, CouplingMap
from qiskit.circuit.library import SwapGate


class BasicSwap(TransformationPass):
    def __init__(self, coupling_map):
        super().__init__()
        self.coupling_map = coupling_map

    def run(self, dag):
        new_dag = dag.copy_empty_like()
        layout = Layout.generate_trivial_layout(*dag.qregs.values())
        for layer in dag.serial_layers():
            subdag = layer["graph"]
            for gate in subdag.two_qubit_ops():
                p0, p1 = layout[gate.qargs[0]], layout[gate.qargs[1]]
                if self.coupling_map.distance(p0, p1) != 1:
                    path = self.coupling_map.shortest_undirected_path(p0, p1)
                    for i in range(len(path) - 2):
                        new_dag.apply_operation_back(
                            SwapGate(), [layout[path[i]], layout[path[i + 1]]]
                        )
                        layout.swap(path[i], path[i + 1])
            new_dag.compose(subdag, qubits=layout.reorder_bits(new_dag.qubits))
        return new_dag


circ = QuantumCircuit(7)
circ.h(0)
circ.cx(0, 4)
circ.cx(6, 1)
out = PassManager([BasicSwap(CouplingMap.from_line(7))]).run(circ)
print(out.count_ops()["swap"])
```

```text
8
```

## Your turn

Three exercises. Write the function that converts a circuit into a DAG, adds
gates at the start and at the end, and returns to the circuit. Write a
transformation pass that replaces each `swap` with three `cx` gates. Write an
analysis pass that counts the two-qubit gates and stores them in the
`property_set`.

```exercise
dag-operations
swap-to-cx
count-two-qubit-gates
```

## To think about

- Qiskit separates analysis passes from transformation passes. What problems
  does that separation spare you when you chain many passes?
- In your Ising chain, each `rzz` costs two `cz` gates. Which pass would you
  write, analysis or transformation, to save some?

## Summary

- The transpiler works on a DAG: input, operation and output nodes.
- Analysis passes write to the `property_set`. Transformation passes change the
  DAG.
- The basic operations are `op_nodes`, `apply_operation_back` and `_front`,
  `substitute_node_with_dag` and `dag_to_circuit`.
- With that we wrote a twirling pass and a SWAP mapper.

To go further on your own:

- Draw the DAG of the lesson's circuit with `dag_drawer(dag)` (requires
  Graphviz).
- Write an `AnalysisPass` that counts the two-qubit gates and stores the result
  in `self.property_set["n2q"]`.
- Original guides:
  [custom transpiler pass](https://quantum.cloud.ibm.com/docs/en/guides/custom-transpiler-pass)
  ·
  [DAG representation](https://quantum.cloud.ibm.com/docs/en/guides/DAG-representation).
