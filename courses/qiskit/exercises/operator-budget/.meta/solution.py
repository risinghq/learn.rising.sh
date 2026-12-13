import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit_addon_obp import backpropagate
from qiskit_addon_obp.utils.simplify import OperatorBudget
from qiskit_addon_utils.slicing import combine_slices, slice_by_gate_types


def terms_with_budget(limit):
    circuit = QuantumCircuit(6)
    for _ in range(4):
        for qubit in range(0, 5, 2):
            circuit.rzz(0.4, qubit, qubit + 1)
        for qubit in range(1, 5, 2):
            circuit.rzz(0.4, qubit, qubit + 1)
        for qubit in range(6):
            circuit.rx(0.2, qubit)
    observable = SparsePauliOp.from_sparse_list([("Z", [i], 1 / 6) for i in range(6)], num_qubits=6)
    layers = slice_by_gate_types(circuit)
    budget = OperatorBudget(max_paulis=limit)
    new, rest, _ = backpropagate(observable, layers, operator_budget=budget)
    short = combine_slices(rest, include_barriers=False) if rest else QuantumCircuit(6)
    value = float(np.real(Statevector(short).expectation_value(new)))
    return len(new), short.depth(), value
