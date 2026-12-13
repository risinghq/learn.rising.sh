import numpy as np
from scipy.linalg import expm

from circuits import operator

from milestone2_trotter import trotter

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


def exact_trotter(n, J, h, dt, steps):
    one_step = expm(-1j * dt * field(n, h)) @ expm(-1j * dt * bonds(n, J))
    return np.linalg.matrix_power(one_step, steps)


def matrix(n, J, h, dt, steps):
    return np.asarray(operator(trotter(n, J, h, dt, steps)).data)


def equal_up_to_phase(a, b):
    return a.shape == b.shape and np.isclose(abs(np.vdot(a, b)) / len(a), 1, atol=1e-8)


def final_m(n, u):
    psi = u[:, 0]
    return round(float(np.real(np.vdot(psi, magnetization(n) @ psi))), 4)


def test_five_steps_of_3_spins_give_the_trotter_operator():
    got = matrix(3, 1.0, 0.5, 0.1, 5)
    assert got.shape == (8, 8), f"`trotter` returns a circuit of {int(np.log2(len(got)))} qubits and it must be 3."
    assert equal_up_to_phase(got, exact_trotter(3, 1.0, 0.5, 0.1, 5)), (
        f"With n = 3, J = 1.0, h = 0.5, dt = 0.1 and steps = 5, `trotter` leaves M_Z = {final_m(3, got)} "
        f"from |000⟩, and five Trotter steps leave {final_m(3, exact_trotter(3, 1.0, 0.5, 0.1, 5))}."
    )


def test_four_spins():
    got = matrix(4, 0.8, 1.1, 0.2, 3)
    assert equal_up_to_phase(got, exact_trotter(4, 0.8, 1.1, 0.2, 3)), (
        f"With n = 4, J = 0.8, h = 1.1, dt = 0.2 and steps = 3, `trotter` leaves M_Z = {final_m(4, got)} from |0000⟩."
    )
