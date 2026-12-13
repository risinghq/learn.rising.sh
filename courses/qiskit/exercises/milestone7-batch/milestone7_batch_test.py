import functools

import numpy as np
from scipy.linalg import expm

from milestone7_batch import run_batch

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)


def on(n, ops):
    """Kronecker product with ops[q] on qubit q; Qiskit puts qubit 0 on the right."""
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
def measured():
    return np.asarray(run_batch(3, 0.8, 1.2, 0.25, 2), dtype=float)


def test_two_jobs_in_a_fake_belem_batch_each_within_0_15_of_the_ideal_value():
    got = measured()
    ideal = trotter(3, 0.8, 1.2, 0.25, 2)[1:]
    assert got.shape == (2,), (
        f"With steps = 2, `run_batch` returns {got.size} values; it must submit one job per step, from 1 to 2."
    )
    worst = float(np.max(np.abs(got - ideal)))
    assert worst < 0.15, (
        f"Your measurements {np.round(got, 3).tolist()} differ from the ideal {np.round(ideal, 3).tolist()} by up to {worst:.3f}."
    )


def test_has_noise():
    got = measured()
    ideal = trotter(3, 0.8, 1.2, 0.25, 2)[1:]
    assert got.shape == (2,), (
        f"With n = 3, J = 0.8, h = 1.2, dt = 0.25 and steps = 2, `run_batch` returns {got.size} values."
    )
    assert np.max(np.abs(got - ideal)) > 1e-3, (
        f"With n = 3, J = 0.8, h = 1.2, dt = 0.25 and steps = 2, `run_batch` returns {np.round(got, 4).tolist()}, "
        "with no noise or shots: measure with the Estimator inside the FakeBelemV2 Batch."
    )
