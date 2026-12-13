import numpy as np
from qiskit_ibm_runtime.fake_provider import FakeFez
from scipy.linalg import expm

from milestone3_transpiled import circuit

from circuits import operator, unsupported

X = np.array([[0, 1], [1, 0]], dtype=complex)
Z = np.diag([1.0, -1.0]).astype(complex)


def kron_on(n, ops):
    m = np.eye(1, dtype=complex)
    for q in reversed(range(n)):
        m = np.kron(m, ops.get(q, np.eye(2)))
    return m


def links(n, J):
    return sum((J * kron_on(n, {i: Z, i + 1: Z}) for i in range(n - 1)), np.zeros((2**n, 2**n)))


def field(n, h):
    return sum(h * kron_on(n, {i: X}) for i in range(n))


def exact_trotter(n, J, h, dt, steps):
    step = expm(-1j * dt * field(n, h)) @ expm(-1j * dt * links(n, J))
    return np.linalg.matrix_power(step, steps)


def equal_up_to_phase(a, b):
    return a.shape == b.shape and np.isclose(abs(np.vdot(a, b)) / len(a), 1, atol=1e-6)


def probabilities(u):
    return np.round(np.abs(u[:, 0]) ** 2, 3).tolist()


def test_four_spins_two_steps_fez_gates_12_cz_and_same_evolution():
    got = circuit(4, 1.0, 0.5, 0.1, 2)
    outside = unsupported(got, FakeFez().target)
    assert not outside, f"Your circuit uses operations that FakeFez does not run: {outside}."
    assert got.count_ops().get("cz", 0) == 12, (
        f"Your circuit has {got.count_ops().get('cz', 0)} cz. Each rzz between neighbors becomes 2 cz, "
        "so 3 links times 2 steps give 12."
    )
    u = np.asarray(operator(got).data)
    assert equal_up_to_phase(u, exact_trotter(4, 1.0, 0.5, 0.1, 2)), (
        f"With J = 1.0, h = 0.5 and dt = 0.1, your circuit takes |0000⟩ to the probabilities {probabilities(u)[:4]}…, "
        f"and two Trotter steps give {probabilities(exact_trotter(4, 1.0, 0.5, 0.1, 2))[:4]}…"
    )


def test_other_parameters():
    u = np.asarray(operator(circuit(3, 0.7, 1.3, 0.15, 3)).data)
    assert equal_up_to_phase(u, exact_trotter(3, 0.7, 1.3, 0.15, 3)), (
        f"With n = 3, J = 0.7, h = 1.3, dt = 0.15 and steps = 3, `circuit` takes |000⟩ to the probabilities {probabilities(u)}."
    )
