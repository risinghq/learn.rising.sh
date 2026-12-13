import numpy as np
from scipy.linalg import expm

from milestone6_magnetization import measured_magnetization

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


def from_counts(m, n, shots):
    """A mean of ±1 over n·shots readings is an integer divided by n·shots."""
    return isinstance(m, float) and np.isclose(m * n * shots, round(m * n * shots), atol=1e-6)


def test_three_spins_and_two_steps_with_fake_manila_noise_bias_the_counts():
    got = measured_magnetization(3, 1.0, 1.0, 0.25, 2, 4000)
    ideal = trotter(3, 1.0, 1.0, 0.25, 2)[-1]
    assert from_counts(got, 3, 4000), (
        f"`measured_magnetization` returns {got!r}, which is not a mean of counts of 4000 shots."
    )
    assert abs(got - ideal) < 0.15, f"Your measurement {got:.4f} is far from noiseless Trotter, {ideal:.4f}."
    assert abs(got - exact(3, 1.0, 1.0, 0.25, 2)[-1]) > 0.03, (
        f"Your measurement {got:.4f} is within 0.03 of the exact value, {exact(3, 1.0, 1.0, 0.25, 2)[-1]:.4f}: "
        "with the FakeManilaV2 noise and seed 3 the bias has to show."
    )


# Seeded Aer counts differ across machines: over seeds 1-8 this case's bias from exact stays at least 0.059.
def test_another_field():
    got = measured_magnetization(3, 0.7, 0.6, 0.25, 4, 4000)
    assert from_counts(got, 3, 4000) and abs(got - trotter(3, 0.7, 0.6, 0.25, 4)[-1]) < 0.15 and (
        abs(got - exact(3, 0.7, 0.6, 0.25, 4)[-1]) > 0.03
    ), f"With n = 3, J = 0.7, h = 0.6, dt = 0.25, steps = 4 and shots = 4000, `measured_magnetization` returns {got!r}."
