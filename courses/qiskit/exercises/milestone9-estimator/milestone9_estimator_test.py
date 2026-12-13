import functools

import numpy as np
from scipy.linalg import expm

from milestone9_estimator import Estimator, measure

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


@functools.cache
def measured(n, J, h, dt, steps):
    return np.asarray(measure(n, J, h, dt, steps), dtype=float)


def test_four_spins_and_three_steps_with_the_client_side_estimator_on_fake_manila():
    module = getattr(Estimator, "__module__", "")
    assert module.startswith("qiskit_ibm_runtime.executor_estimator"), (
        f"Your `Estimator` comes from `{module}`; import the client-side one."
    )
    got = measured(4, 1.0, 0.5, 0.2, 3)
    ideal = ideal_trotter(4, 1.0, 0.5, 0.2, 3)[1:]
    assert got.shape == (3,), (
        f"With steps = 3, `measure` returns {got.size} values; measure one circuit per step, 1 to 3."
    )
    rms = float(np.sqrt(np.mean((got - ideal) ** 2)))
    assert rms < 0.12, (
        f"Your curve {np.round(got, 3).tolist()} departs from the ideal "
        f"{np.round(ideal, 3).tolist()} with an RMS of {rms:.3f}."
    )


def test_has_noise():
    got = measured(4, 1.0, 0.5, 0.2, 3)
    ideal = ideal_trotter(4, 1.0, 0.5, 0.2, 3)[1:]
    assert got.shape == (3,), (
        f"With n = 4, J = 1.0, h = 0.5, dt = 0.2 and steps = 3, `measure` returns {got.size} values."
    )
    assert np.max(np.abs(got - ideal)) > 1e-3, (
        f"With n = 4, J = 1.0, h = 0.5, dt = 0.2 and steps = 3, `measure` returns "
        f"{np.round(got, 4).tolist()}, with no noise or shots: measure with the Estimator on FakeManilaV2."
    )
