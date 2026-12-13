from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp
from qiskit_addon_obp import backpropagate
from qiskit_addon_obp.utils.simplify import OperatorBudget
from qiskit_addon_utils.slicing import combine_slices, slice_by_gate_types


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for a in range(0, n - 1, 2):
            qc.rzz(2 * J * dt, a, a + 1)
        for a in range(1, n - 1, 2):
            qc.rzz(2 * J * dt, a, a + 1)
        for a in range(n):
            qc.rx(2 * h * dt, a)
    return qc


def savings(n, J, h, dt, steps, limit):
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    layers = slice_by_gate_types(trotter(n, J, h, dt, steps))
    observable, rest = M, layers  # TODO: backpropagate with all the layers and an OperatorBudget of limit terms
    short = combine_slices(list(rest), include_barriers=False) if rest else QuantumCircuit(n)
    return short, observable
