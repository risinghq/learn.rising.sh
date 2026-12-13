import functools

import numpy as np
from scipy.linalg import expm

from milestone5_estimator import run_circuits

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)


def on(n, ops):
    """The Kronecker product with ops[q] on qubit q. Qiskit puts qubit 0 on the right."""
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


@functools.cache
def measured(n, J, h, dt, steps, shots):
    return np.asarray(run_circuits(n, J, h, dt, steps, shots), dtype=float)


def test_measured_curve_follows_the_ideal_one_on_noisy_fake_manila():
    got = measured(3, 1.0, 1.0, 0.25, 4, 2000)
    ideal = trotter(3, 1.0, 1.0, 0.25, 4)[1:]
    assert got.shape == (4,), (
        f"With steps = 4, `run_circuits` returns {got.size} values. "
        "It must return one per circuit, from 1 to 4 steps."
    )
    rms = float(np.sqrt(np.mean((got - ideal) ** 2)))
    assert rms < 0.12, (
        f"Your curve {np.round(got, 3).tolist()} departs from the ideal {np.round(ideal, 3).tolist()} "
        f"with an RMS of {rms:.3f}."
    )


def test_result_has_noise():
    got = measured(3, 1.0, 1.0, 0.25, 4, 2000)
    ideal = trotter(3, 1.0, 1.0, 0.25, 4)[1:]
    assert got.shape == (4,) and np.max(np.abs(got - ideal)) > 1e-3, (
        f"With n = 3, J = 1.0, h = 1.0, dt = 0.25, steps = 4 and shots = 2000, `run_circuits` returns "
        f"{np.round(got, 4).tolist()}, with no noise or shots. Run on FakeManilaV2 with the Estimator."
    )
