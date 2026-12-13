import numpy as np
from scipy.linalg import expm

from circuits import operator

from milestone1_step import step

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)
I2 = np.eye(2, dtype=complex)


def exact_step(J, h, dt):
    zz = J * np.kron(Z, Z)
    x = h * (np.kron(X, I2) + np.kron(I2, X))
    return expm(-1j * dt * x) @ expm(-1j * dt * zz)


def matrix(J, h, dt):
    return np.asarray(operator(step(J, h, dt)).data)


def equal_up_to_phase(a, b):
    return a.shape == b.shape and np.isclose(abs(np.vdot(a, b)) / len(a), 1, atol=1e-8)


def probabilities(u):
    return np.round(np.abs(u[:, 0]) ** 2, 4).tolist()


def test_circuit_applies_exp_zz_then_exp_x_to_both_spins():
    got = matrix(1.0, 0.5, 0.1)
    assert got.shape == (4, 4), f"`step` returns a circuit of {int(np.log2(len(got)))} qubits and it must be 2."
    assert equal_up_to_phase(got, exact_step(1.0, 0.5, 0.1)), (
        f"With J = 1.0, h = 0.5 and dt = 0.1, your step takes |00⟩ to the probabilities {probabilities(got)}, "
        f"and the Trotter step gives {probabilities(exact_step(1.0, 0.5, 0.1))}."
    )


def test_other_parameters():
    got = matrix(0.7, 1.2, 0.25)
    assert equal_up_to_phase(got, exact_step(0.7, 1.2, 0.25)), (
        f"With J = 0.7, h = 1.2 and dt = 0.25, your step takes |00⟩ to the probabilities {probabilities(got)}."
    )
