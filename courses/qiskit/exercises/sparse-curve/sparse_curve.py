import numpy as np
from qiskit.quantum_info import SparsePauliOp
from scipy.sparse.linalg import expm_multiply


def hamiltonian(n, J, h):
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n)


def magnetization(n):
    return SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)


def sparse_curve(n, J, h, dt, steps):
    """⟨M⟩ at t = 0, dt, …, steps·dt under exp(-i H dt) from |0…0⟩, without a dense matrix."""
    values = []  # TODO: sparse H and M, then expm_multiply once per step
    return values


print(np.round(sparse_curve(14, 1.0, 0.5, 0.25, 8), 4))
