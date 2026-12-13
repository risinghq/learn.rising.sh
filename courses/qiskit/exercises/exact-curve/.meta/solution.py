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
    U = expm(-1j * dt * hamiltonian(n, J, h).to_matrix())
    psi = Statevector.from_label("0" * n)
    exact = []
    for _ in range(steps + 1):
        exact.append(float(psi.expectation_value(M).real))
        psi = psi.evolve(U)

    qc = QuantumCircuit(n)
    trotter = [1.0]
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
        trotter.append(float(Statevector(qc).expectation_value(M).real))
    return exact, trotter
