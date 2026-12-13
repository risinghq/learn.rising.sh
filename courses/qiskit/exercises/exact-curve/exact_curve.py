import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from scipy.linalg import expm


def hamiltonian(n, J, h):
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


def magnetization(n):
    return SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)


def curves(n, J, h, dt, steps):
    M = magnetization(n)
    exact = []  # TODO: ⟨M⟩ at t = 0, dt, …, steps·dt under exact evolution from |0…0⟩

    qc = QuantumCircuit(n)
    trotter = [1.0]
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
        trotter.append(float(Statevector(qc).expectation_value(M).real))
    return exact, trotter
