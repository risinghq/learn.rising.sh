import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit_addon_obp import backpropagate
from qiskit_addon_utils.slicing import combine_slices, slice_by_gate_types


def backprop(absorbed_layers):
    n, steps, j, h, dt = 6, 4, 1.0, 0.5, 0.2
    circuit = QuantumCircuit(n)
    for _ in range(steps):
        for qubit in range(0, n - 1, 2):
            circuit.rzz(2 * j * dt, qubit, qubit + 1)
        for qubit in range(1, n - 1, 2):
            circuit.rzz(2 * j * dt, qubit, qubit + 1)
        for qubit in range(n):
            circuit.rx(2 * h * dt, qubit)
    observable = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    layers = slice_by_gate_types(circuit)
    new, rest, _ = backpropagate(observable, layers[-absorbed_layers:])
    short = combine_slices(layers[:-absorbed_layers] + list(rest), include_barriers=False)
    value = float(np.real(Statevector(short).expectation_value(new)))
    return len(new), short.depth(), value
