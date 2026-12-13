import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import SparsePauliOp, Statevector
from scipy.linalg import expm

from milestone2_curve import trotter_curve


def reference(n, J, h, dt, K):
    observable = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n)
    values = []
    for k in range(K + 1):
        qc = QuantumCircuit(n)
        for _ in range(k):
            for i in range(n - 1):
                qc.rzz(2 * J * dt, i, i + 1)
            for i in range(n):
                qc.rx(2 * h * dt, i)
        values.append(float(np.real(Statevector.from_instruction(qc).expectation_value(observable))))
    return np.array(values)


def exact(n, J, h, dt, K):
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)]
    H = SparsePauliOp.from_sparse_list(terms, num_qubits=n).to_matrix()
    M = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n).to_matrix()
    psi = np.zeros(2**n, dtype=complex)
    psi[0] = 1
    U = expm(-1j * H * dt)
    values = []
    for _ in range(K + 1):
        values.append(float(np.real(np.vdot(psi, M @ psi))))
        psi = U @ psi
    return np.array(values)


def test_curve_follows_the_reference_and_has_k_plus_1_points():
    got = np.asarray(trotter_curve(4, 1.0, 0.5, 0.1, 8), dtype=float)
    want = reference(4, 1.0, 0.5, 0.1, 8)
    assert got.shape == (9,), f"With K = 8, `trotter_curve` has {got.size} points."
    assert np.allclose(got, want, atol=1e-10), (
        f"The Trotter curve returns {np.round(got, 4).tolist()}; "
        f"the reference is {np.round(want, 4).tolist()}."
    )
    worst = np.max(np.abs(got - exact(4, 1.0, 0.5, 0.1, 8)))
    assert worst < 0.02, (
        f"Your curve departs from the exact evolution by up to {worst:.3f}; with dt = 0.1 it must stay within 0.02."
    )


def test_three_spins():
    got = np.asarray(trotter_curve(3, 0.7, 1.3, 0.2, 5), dtype=float)
    assert got.shape == (6,) and np.allclose(got, reference(3, 0.7, 1.3, 0.2, 5), atol=1e-8), (
        f"With n = 3, J = 0.7, h = 1.3, dt = 0.2 and K = 5, `trotter_curve` returns {np.round(got, 4).tolist()}."
    )
