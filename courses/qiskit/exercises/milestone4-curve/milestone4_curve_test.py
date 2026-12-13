import numpy as np
from scipy.linalg import expm

from milestone4_curve import curves

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)


def on(n, ops):
    """Kronecker product with ops[q] on qubit q; Qiskit puts qubit 0 on the right."""
    m = np.eye(1, dtype=complex)
    for q in reversed(range(n)):
        m = np.kron(m, ops.get(q, np.eye(2)))
    return m


def bonds(n, J):
    return sum((J * on(n, {i: Z, i + 1: Z}) for i in range(n - 1)), np.zeros((2**n, 2**n)))


def field(n, h):
    return sum(h * on(n, {i: X}) for i in range(n))


def magnetization(n):
    return sum(on(n, {i: Z}) for i in range(n)) / n


def ising(n, J, h):
    return bonds(n, J) + field(n, h)


def initial(n):
    psi = np.zeros(2**n, dtype=complex)
    psi[0] = 1
    return psi


def curve(n, U, steps):
    psi, M, values = initial(n), magnetization(n), []
    for _ in range(steps + 1):
        values.append(float(np.real(np.vdot(psi, M @ psi))))
        psi = U @ psi
    return np.array(values)


def exact(n, J, h, dt, steps):
    return curve(n, expm(-1j * dt * ising(n, J, h)), steps)


def trotter(n, J, h, dt, steps):
    return curve(n, expm(-1j * dt * field(n, h)) @ expm(-1j * dt * bonds(n, J)), steps)


def read(n, J, h, dt, steps):
    got = curves(n, J, h, dt, steps)
    assert isinstance(got, (list, tuple)) and len(got) == 2, (
        f"`curves` must return two lists, (exact, trotter), and it returns {got!r}."
    )
    return np.asarray(got[0], dtype=float), np.asarray(got[1], dtype=float)


def test_four_spins_20_steps_exact_trotter_and_distance():
    e, t = read(4, 1.0, 0.5, 0.1, 20)
    assert e.shape == (21,) and t.shape == (21,), (
        f"With steps = 20, the curves from `curves` have {e.size} and {t.size} points; they must have 21."
    )
    assert np.allclose(e, exact(4, 1.0, 0.5, 0.1, 20), atol=1e-8), (
        f"The exact curve from `curves` is {np.round(e, 3).tolist()[:6]}…, and evolving with exp(-iHt) gives "
        f"{np.round(exact(4, 1.0, 0.5, 0.1, 20), 3).tolist()[:6]}…"
    )
    assert np.allclose(t, trotter(4, 1.0, 0.5, 0.1, 20), atol=1e-8), (
        f"The Trotter curve from `curves` is {np.round(t, 3).tolist()[:6]}…"
    )
    assert np.max(np.abs(e - t)) < 0.05, (
        f"The two curves differ by {np.max(np.abs(e - t)):.3f}; with dt = 0.1 they must stay within 0.05."
    )


def test_exact_curve_three_spins():
    e, _ = read(3, 0.8, 1.2, 0.2, 5)
    assert e.shape == (6,) and np.allclose(e, exact(3, 0.8, 1.2, 0.2, 5), atol=1e-8), (
        f"With n = 3, J = 0.8, h = 1.2, dt = 0.2 and steps = 5, the exact curve from `curves` is {np.round(e, 4).tolist()}."
    )


def test_trotter_curve_three_spins():
    _, t = read(3, 0.8, 1.2, 0.2, 5)
    assert t.shape == (6,) and np.allclose(t, trotter(3, 0.8, 1.2, 0.2, 5), atol=1e-8), (
        f"With n = 3, J = 0.8, h = 1.2, dt = 0.2 and steps = 5, the Trotter curve from `curves` is {np.round(t, 4).tolist()}."
    )
