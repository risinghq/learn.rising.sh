import numpy as np
from scipy.linalg import expm

from milestone4_noise import noisy_curve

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


PAULIS = [np.eye(2, dtype=complex), X, np.array([[0, -1j], [1j, 0]]), Z]


def depolarize(rho, n, i, p):
    """The two-qubit depolarizing channel on spins i and i + 1."""
    twirl = sum(
        on(n, {i: a, i + 1: b}) @ rho @ on(n, {i: a, i + 1: b}) for a in PAULIS for b in PAULIS
    )
    return (1 - p) * rho + p * twirl / 16


def noisy(n, J, h, dt, steps, p):
    """Each rzz is two cx, and each cx leaves a depolarizing error of probability p on its pair."""
    ux = expm(-1j * dt * field(n, h))
    rho = np.outer(initial(n), initial(n))
    M, values = magnetization(n), []
    for k in range(steps + 1):
        values.append(float(np.real(np.trace(M @ rho))))
        for i in range(n - 1):
            u = expm(-1j * dt * J * on(n, {i: Z, i + 1: Z}))
            rho = depolarize(depolarize(u @ rho @ u.conj().T, n, i, p), n, i, p)
        rho = ux @ rho @ ux.conj().T
    return np.array(values)


def read(n, J, h, dt, steps, p):
    return np.asarray(noisy_curve(n, J, h, dt, steps, p), dtype=float)


def test_four_spins_curve_matches_the_noise_model_and_leaves_the_ideal():
    got = read(4, 1.0, 1.0, 0.1, 6, 0.02)
    assert got.shape == (7,), f"With steps = 6, your curve has {got.size} points; it must have 7, from t = 0 to t = 0.6."
    assert np.max(np.abs(got - trotter(4, 1.0, 1.0, 0.1, 6))) > 0.02, (
        f"Your curve {np.round(got, 3).tolist()} is the noiseless Trotter curve. Check that the model "
        "puts the error on the cx gates and that you simulate the circuit already transpiled to cx."
    )
    assert np.allclose(got, noisy(4, 1.0, 1.0, 0.1, 6, 0.02), atol=1e-6), (
        f"Your curve is {np.round(got, 4).tolist()} and a depolarizing error of p = 0.02 on every cx gives "
        f"{np.round(noisy(4, 1.0, 1.0, 0.1, 6, 0.02), 4).tolist()}."
    )


def test_three_spins():
    got = read(3, 0.7, 0.9, 0.2, 4, 0.05)
    assert got.shape == (5,) and np.allclose(got, noisy(3, 0.7, 0.9, 0.2, 4, 0.05), atol=1e-6), (
        f"With n = 3, J = 0.7, h = 0.9, dt = 0.2, steps = 4 and p = 0.05, `noisy_curve` returns {np.round(got, 4).tolist()}."
    )
