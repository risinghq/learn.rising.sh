import numpy as np
from scipy.linalg import expm
from qiskit.quantum_info import SparsePauliOp


def ideal_curve(n, J, h, dt, steps):
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)]
    terms += [("X", [i], h) for i in range(n)]
    hamiltonian = SparsePauliOp.from_sparse_list(terms, num_qubits=n).to_matrix()
    magnetization = SparsePauliOp.from_sparse_list(
        [("Z", [i], 1 / n) for i in range(n)], num_qubits=n
    ).to_matrix()
    evolution = expm(-1j * hamiltonian * dt)
    state = np.zeros(2**n, dtype=complex)
    state[0] = 1
    values = []
    for _ in range(steps + 1):
        values.append(float(np.real(np.vdot(state, magnetization @ state))))
        state = evolution @ state
    return values
