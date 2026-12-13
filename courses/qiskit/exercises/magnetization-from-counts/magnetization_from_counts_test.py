import numpy as np
from scipy.linalg import expm

from magnetization_from_counts import magnetization_from_counts

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)


def on_qubits(n, ops):
    # Qiskit puts qubit 0 on the right of the Kronecker product.
    m = np.eye(1, dtype=complex)
    for q in reversed(range(n)):
        m = np.kron(m, ops.get(q, np.eye(2)))
    return m


def bonds(n, J):
    return sum((J * on_qubits(n, {i: Z, i + 1: Z}) for i in range(n - 1)), np.zeros((2**n, 2**n)))


def field(n, h):
    return sum(h * on_qubits(n, {i: X}) for i in range(n))


def magnetization(n):
    return sum(on_qubits(n, {i: Z}) for i in range(n)) / n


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


def ideal_trotter(n, J, h, dt, steps):
    return curve(n, expm(-1j * dt * field(n, h)) @ expm(-1j * dt * bonds(n, J)), steps)


def comes_from_counts(m, n, shots):
    return np.isclose(m * n * shots, round(m * n * shots), atol=1e-6)


def test_four_spins_four_steps_and_4000_shots_from_the_sampler_counts_on_fake_manila():
    got = float(magnetization_from_counts(4, 1.0, 0.5, 0.2, 4, 4000))
    assert comes_from_counts(got, 4, 4000), (
        f"Your magnetization {got!r} does not come from 4000 shots of 4 bits: count it from the counts."
    )
    ideal = ideal_trotter(4, 1.0, 0.5, 0.2, 4)[-1]
    assert abs(got - ideal) < 0.15, (
        f"Your magnetization is {got:.4f} and the ideal is {ideal:.4f}: check the sign of each bit."
    )
    assert abs(got - ideal) > 0.05, (
        f"Your magnetization {got:.4f} has almost no noise; run the Sampler on FakeManilaV2."
    )


def test_three_spins():
    got = float(magnetization_from_counts(3, 0.8, 1.2, 0.3, 3, 4000))
    ideal = ideal_trotter(3, 0.8, 1.2, 0.3, 3)[-1]
    assert comes_from_counts(got, 3, 4000) and 0.03 < abs(got - ideal) < 0.15, (
        f"With n = 3, J = 0.8, h = 1.2, dt = 0.3, steps = 3 and shots = 4000, "
        f"`magnetization_from_counts` returns {round(got, 4)}."
    )
