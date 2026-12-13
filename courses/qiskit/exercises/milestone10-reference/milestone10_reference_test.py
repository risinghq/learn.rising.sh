import numpy as np
from scipy.linalg import expm

from milestone10_reference import curves

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)


def on(n, ops):
    """The Kronecker product with ops[q] on qubit q; Qiskit puts qubit 0 on the right."""
    m = np.eye(1, dtype=complex)
    for q in reversed(range(n)):
        m = np.kron(m, ops.get(q, np.eye(2)))
    return m


def links(n, J):
    return sum((J * on(n, {i: Z, i + 1: Z}) for i in range(n - 1)), np.zeros((2**n, 2**n)))


def field(n, h):
    return sum(h * on(n, {i: X}) for i in range(n))


def magnetization(n):
    return sum(on(n, {i: Z}) for i in range(n)) / n


def ising(n, J, h):
    return links(n, J) + field(n, h)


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
    return curve(n, expm(-1j * dt * field(n, h)) @ expm(-1j * dt * links(n, J)), steps)


def read(n, J, h, T, steps):
    got = curves(n, J, h, T, steps)
    assert isinstance(got, (list, tuple)) and len(got) == 2, f"`curves` must return (exact, trotter) and it returns {got!r}."
    return np.asarray(got[0], dtype=float), np.asarray(got[1], dtype=float)


def test_four_spins_twenty_steps_two_curves_within_001():
    e, t = read(4, 1.0, 1.0, 2.0, 20)
    assert e.shape == (21,) and t.shape == (21,), f"With steps = 20, your curves have {e.size} and {t.size} points; each one includes t = 0 and t = T."
    assert np.allclose(e, exact(4, 1.0, 1.0, 0.1, 20), atol=1e-6), (
        f"Your exact curve starts {np.round(e[:4], 4).tolist()}…; at each t = k · T / steps evolve |0000⟩ with e^(-iHt)."
    )
    assert np.allclose(t, trotter(4, 1.0, 1.0, 0.1, 20), atol=1e-6), (
        f"Your Trotter curve starts {np.round(t[:4], 4).tolist()}…; each step uses dt = T / steps."
    )
    worst = float(np.max(np.abs(e - t)))
    assert worst < 0.01, f"With 20 steps your curves differ by up to {worst:.4f}."


def test_three_spins():
    e, t = read(3, 0.7, 1.3, 1.5, 6)
    assert e.shape == t.shape == (7,), f"With n = 3, T = 1.5 and steps = 6, `curves` returns {e.size} and {t.size} points."
    assert np.allclose(e, exact(3, 0.7, 1.3, 0.25, 6), atol=1e-6) and np.allclose(t, trotter(3, 0.7, 1.3, 0.25, 6), atol=1e-6), (
        f"With n = 3, J = 0.7, h = 1.3, T = 1.5 and steps = 6, `curves` returns exact = {np.round(e, 4).tolist()} "
        f"and trotter = {np.round(t, 4).tolist()}."
    )
