import numpy as np
from scipy.linalg import expm

from sparse_curve import sparse_curve

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)

FOURTEEN = [
    0.9999999999999997,
    0.9711321992637547,
    0.9085639201588281,
    0.8576940841092208,
    0.8392174108345347,
    0.8382981121141287,
    0.8330467130981173,
    0.8198065021993738,
    0.8078858313903483,
]


def on(n, ops):
    """Kronecker product with ops[q] on qubit q; Qiskit puts qubit 0 on the right."""
    m = np.eye(1, dtype=complex)
    for q in reversed(range(n)):
        m = np.kron(m, ops.get(q, np.eye(2)))
    return m


def dense_curve(n, J, h, dt, steps):
    H = sum(J * on(n, {i: Z, i + 1: Z}) for i in range(n - 1)) + sum(
        h * on(n, {i: X}) for i in range(n)
    )
    M = sum(on(n, {i: Z}) for i in range(n)) / n
    U = expm(-1j * dt * H)
    psi = np.zeros(2**n, dtype=complex)
    psi[0] = 1
    values = []
    for _ in range(steps + 1):
        values.append(float(np.real(np.vdot(psi, M @ psi))))
        psi = U @ psi
    return np.array(values)


def read(n, J, h, dt, steps):
    got = np.asarray(sparse_curve(n, J, h, dt, steps), dtype=float)
    assert got.shape == (steps + 1,), (
        f"With steps = {steps}, `sparse_curve` returns {got.size} points; it must return {steps + 1}, from t = 0 to t = steps·dt."
    )
    return got


def test_four_spins_match_the_dense_curve():
    got = read(4, 1.0, 0.5, 0.25, 4)
    want = dense_curve(4, 1.0, 0.5, 0.25, 4)
    assert np.allclose(got, want, atol=1e-8), (
        f"For 4 spins, dt = 0.25, `sparse_curve` gives {np.round(got, 4).tolist()} and exp(-iHt) gives {np.round(want, 4).tolist()}."
    )


def test_seven_spins_other_couplings():
    got = read(7, 0.8, 1.2, 0.2, 6)
    want = dense_curve(7, 0.8, 1.2, 0.2, 6)
    assert np.allclose(got, want, atol=1e-8), (
        f"For 7 spins, J = 0.8, h = 1.2, dt = 0.2, `sparse_curve` gives {np.round(got, 4).tolist()} and exp(-iHt) gives {np.round(want, 4).tolist()}."
    )


def test_fourteen_spins():
    got = read(14, 1.0, 0.5, 0.25, 8)
    assert np.allclose(got, FOURTEEN, atol=1e-7), (
        f"For 14 spins, dt = 0.25, `sparse_curve` gives {np.round(got, 4).tolist()} and the exact curve is {np.round(FOURTEEN, 4).tolist()}."
    )
