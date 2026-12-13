import numpy as np
from scipy.linalg import expm

from zne_by_folding import zne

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


def trotter(n, J, h, dt, steps):
    return curve(n, expm(-1j * dt * field(n, h)) @ expm(-1j * dt * links(n, J)), steps)


PAULIS = [np.eye(2, dtype=complex), X, np.array([[0, -1j], [1j, 0]]), Z]


def depolarize(rho, n, i, p):
    """The two-qubit depolarizing channel on spins i and i + 1."""
    twirl = sum(
        on(n, {i: a, i + 1: b}) @ rho @ on(n, {i: a, i + 1: b}) for a in PAULIS for b in PAULIS
    )
    return (1 - p) * rho + p * twirl / 16


def layer(rho, n, J, h, dt, p, inverse):
    """One Trotter step, or its inverse, with two depolarizing errors after each rzz."""
    ux = expm(-1j * dt * field(n, h))
    sign, order = (1, range(n - 1)) if not inverse else (-1, reversed(range(n - 1)))
    if inverse:
        rho = ux.conj().T @ rho @ ux
    for i in order:
        u = expm(-1j * sign * dt * J * on(n, {i: Z, i + 1: Z}))
        rho = depolarize(depolarize(u @ rho @ u.conj().T, n, i, p), n, i, p)
    if not inverse:
        rho = ux @ rho @ ux.conj().T
    return rho


def folded(n, J, h, dt, steps, p):
    """⟨M⟩ at noise factors 1, 3 and 5: U, U U† U and U U† U U† U."""
    values = []
    for k in (0, 1, 2):
        rho = np.outer(initial(n), initial(n))
        for stretch in [False] + [True, False] * k:
            for _ in range(steps):
                rho = layer(rho, n, J, h, dt, p, stretch)
        values.append(float(np.real(np.trace(magnetization(n) @ rho))))
    return values


def mitigated(n, J, h, dt, steps, p):
    _, intercept = np.polyfit([1, 3, 5], np.log(folded(n, J, h, dt, steps, p)), 1)
    return float(np.exp(intercept))


def read(n, J, h, dt, steps, p):
    got = zne(n, J, h, dt, steps, p)
    assert isinstance(got, (list, tuple)) and len(got) == 2, (
        f"`zne` must return (raw, mitigated) and returns {got!r}."
    )
    return float(got[0]), float(got[1])


def test_three_spins_and_p_003_raw_value_zero_noise_extrapolation_and_improvement():
    raw, mitigated_value = read(3, 1.0, 1.0, 0.25, 2, 0.03)
    assert np.isclose(raw, folded(3, 1.0, 1.0, 0.25, 2, 0.03)[0], atol=1e-6), (
        f"Your raw value is {raw:.4f} and the unfolded circuit, with p = 0.03 on every cx, gives "
        f"{folded(3, 1.0, 1.0, 0.25, 2, 0.03)[0]:.4f}."
    )
    ideal = trotter(3, 1.0, 1.0, 0.25, 2)[-1]
    assert abs(mitigated_value - ideal) < abs(raw - ideal), (
        f"The extrapolation {mitigated_value:.4f} is not closer to noiseless Trotter ({ideal:.4f}) than the raw value {raw:.4f}. "
        "If the three factors give the same value, the transpiler cancelled U† U: separate the halves with barriers."
    )
    assert np.isclose(mitigated_value, mitigated(3, 1.0, 1.0, 0.25, 2, 0.03), atol=1e-5), (
        f"Your extrapolation is {mitigated_value:.4f}; the exponential through factors 1, 3 and 5 gives "
        f"{mitigated(3, 1.0, 1.0, 0.25, 2, 0.03):.4f} at factor 0."
    )


def test_another_field():
    _, mitigated_value = read(3, 0.8, 0.6, 0.3, 2, 0.05)
    assert np.isclose(mitigated_value, mitigated(3, 0.8, 0.6, 0.3, 2, 0.05), atol=1e-5), (
        f"With n = 3, J = 0.8, h = 0.6, dt = 0.3, steps = 2 and p = 0.05, `zne` extrapolates {round(mitigated_value, 4)}."
    )
