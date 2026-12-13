import numpy as np
from scipy.linalg import expm

from milestone4_validity import validity_time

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


def validity(n, J, h, dt, steps, p, tol):
    far = np.abs(noisy(n, J, h, dt, steps, p) - exact(n, J, h, dt, steps)) > tol
    return float(np.argmax(far) * dt) if far.any() else None


def same_time(a, b):
    if a is None or b is None:
        return a is None and b is None
    return isinstance(a, (int, float)) and np.isclose(a, b)


def test_four_spins_noisy_simulation_stops_being_valid_at_t_01():
    got = validity_time(4, 1.0, 1.0, 0.1, 10, 0.02, 0.05)
    assert same_time(got, validity(4, 1.0, 1.0, 0.1, 10, 0.02, 0.05)), (
        f"`validity_time` returns {got!r}, and the noisy curve first departs from the exact one by more than 0.05 "
        f"at t = {validity(4, 1.0, 1.0, 0.1, 10, 0.02, 0.05)}."
    )


def test_three_spins():
    got = validity_time(3, 0.9, 1.2, 0.35, 6, 0.01, 0.06)
    assert same_time(got, validity(3, 0.9, 1.2, 0.35, 6, 0.01, 0.06)), (
        f"With n = 3, J = 0.9, h = 1.2, dt = 0.35, steps = 6, p = 0.01 and tol = 0.06, `validity_time` returns {got!r}."
    )
