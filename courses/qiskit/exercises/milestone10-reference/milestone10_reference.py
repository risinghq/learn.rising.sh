import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from scipy.linalg import expm


def trotter(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    return qc


def curves(n, J, h, T, steps):
    dt = T / steps
    H = SparsePauliOp.from_sparse_list(
        [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)], num_qubits=n
    ).to_matrix()
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    psi0 = np.zeros(2**n, dtype=complex)
    psi0[0] = 1
    exact = []  # TODO: at each t = k · dt, evolve psi0 with e^(-iHt) and measure M
    trot = [float(np.real(Statevector(trotter(n, J, h, dt, k)).expectation_value(M))) for k in range(steps + 1)]
    return exact, trot
