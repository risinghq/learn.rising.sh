import numpy as np
from qiskit.quantum_info import SparsePauliOp
from scipy.linalg import expm

from trotter_curve import trotter_curve


def exact(n, J, h, dt, K):
    """⟨M_Z⟩ at the times k·dt with the exact evolution, from |0…0⟩."""
    terms = [("ZZ", [i, i + 1], J) for i in range(n - 1)] + [("X", [i], h) for i in range(n)]
    H = SparsePauliOp.from_sparse_list(terms, num_qubits=n).to_matrix()
    Mz = SparsePauliOp.from_sparse_list([("Z", [i], 1 / n) for i in range(n)], num_qubits=n).to_matrix()
    U = expm(-1j * H * dt)
    psi = np.zeros(2**n, dtype=complex)
    psi[0] = 1
    values = []
    for _ in range(K + 1):
        values.append(float(np.real(np.vdot(psi, Mz @ psi))))
        psi = U @ psi
    return np.array(values)


def curve(n, J, h, dt, K):
    return np.asarray(trotter_curve(n, J, h, dt, K), dtype=float)


def test_four_spins_and_20_steps_give_21_points_that_follow_the_exact_curve():
    got = curve(4, 1.0, 0.5, 0.1, 20)
    assert got.shape == (21,), f"With n = 4 and K = 20, `trotter_curve` returns {got.size} values and it must be 21."
    assert np.isclose(got[0], 1), (
        f"The first point of the curve is {round(got[0], 3)} and the chain starts with all spins in |0⟩."
    )
    worst = np.max(np.abs(got - exact(4, 1.0, 0.5, 0.1, 20)))
    assert worst < 0.02, f"The Trotter curve departs from the exact one by up to {worst:.3f}; the error must be below 0.02."


def test_without_a_field_the_magnetization_stays_at_1():
    got = curve(3, 1.0, 0.0, 0.2, 5)
    assert got.shape == (6,) and np.allclose(got, 1), (
        f"With n = 3, h = 0 and K = 5, `trotter_curve` returns {np.round(got, 2).tolist()}."
    )


def test_zero_steps():
    got = curve(2, 1.0, 0.5, 0.1, 0)
    assert got.shape == (1,), f"With K = 0, `trotter_curve` returns {got.size} values."


def test_without_coupling():
    got = curve(2, 0.0, 0.5, 0.2, 5)
    assert got.shape == (6,) and np.allclose(got, exact(2, 0.0, 0.5, 0.2, 5), atol=1e-6), (
        f"With n = 2, J = 0, h = 0.5, dt = 0.2 and K = 5, `trotter_curve` returns {np.round(got, 3).tolist()}."
    )


def test_three_spins():
    got = curve(3, 0.7, 0.4, 0.1, 8)
    assert got.shape == (9,) and np.max(np.abs(got - exact(3, 0.7, 0.4, 0.1, 8))) < 0.02, (
        f"With n = 3, J = 0.7, h = 0.4, dt = 0.1 and K = 8, `trotter_curve` returns {np.round(got, 3).tolist()}."
    )
