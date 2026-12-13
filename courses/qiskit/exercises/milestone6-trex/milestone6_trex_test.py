import numpy as np
from scipy.linalg import expm

from milestone6_trex import trex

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


def test_three_spins_with_readout_error_trex_returns_the_noiseless_trotter_value():
    got = trex(3, 1.0, 1.0, 0.25, 3, 4000)
    ideal = trotter(3, 1.0, 1.0, 0.25, 3)[-1]
    assert isinstance(got, float) and abs(got - ideal) < 0.03, (
        f"`trex` returns {got!r} and noiseless Trotter gives {ideal:.4f}. The biased readout only cancels "
        "if you average over all the flips and divide by the calibration of the empty circuit."
    )


def test_another_field():
    got = trex(3, 0.8, 1.2, 0.3, 3, 4000)
    assert isinstance(got, float) and abs(got - trotter(3, 0.8, 1.2, 0.3, 3)[-1]) < 0.03, (
        f"With n = 3, J = 0.8, h = 1.2, dt = 0.3, steps = 3 and shots = 4000, `trex` returns {got!r}."
    )
