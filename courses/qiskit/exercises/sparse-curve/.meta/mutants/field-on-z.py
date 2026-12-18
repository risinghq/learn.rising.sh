import numpy as np
from qiskit.quantum_info import SparsePauliOp
from scipy.sparse.linalg import expm_multiply


def hamiltonian(n, J, h):
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


def magnetization(n):
    return SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)


def sparse_curve(n, J, h, dt, steps):
    H = hamiltonian(n, J, h).to_matrix(sparse=True)
    M = SparsePauliOp.from_sparse_list(
        [("X", [i], 1 / n) for i in range(n)], num_qubits=n
    ).to_matrix(sparse=True)
    psi = np.zeros(2**n, dtype=complex)
    psi[0] = 1
    values = []
    for _ in range(steps + 1):
        values.append(float(np.real(np.vdot(psi, M @ psi))))
        psi = expm_multiply(-1j * dt * H, psi)
    return values


print(np.round(sparse_curve(14, 1.0, 0.5, 0.25, 8), 4))
