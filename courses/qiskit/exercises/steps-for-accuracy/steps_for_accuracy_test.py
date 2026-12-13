import functools

import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_ibm_runtime.fake_provider import FakeFez
from scipy.linalg import expm

from steps_for_accuracy import choose_steps, evaluate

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


@functools.cache
def fez():
    return FakeFez()


def circuit(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for i in range(n - 1):
            qc.rzz(2 * J * dt, i, i + 1)
        for i in range(n):
            qc.rx(2 * h * dt, i)
    qc.measure_all()
    return qc


def reference(n, J, h, T, steps):
    dt = T / steps
    error = float(np.max(np.abs(exact(n, J, h, dt, steps) - trotter(n, J, h, dt, steps))))
    return error, transpile(circuit(n, J, h, dt, steps), fez(), optimization_level=1, seed_transpiler=7).depth()


def read(n, J, h, T, steps):
    got = evaluate(n, J, h, T, steps)
    assert isinstance(got, (list, tuple)) and len(got) == 2, f"`evaluate` must return (max_error, depth) and it returns {got!r}."
    return float(got[0]), got[1]


def test_four_spins_max_error_depth_and_a_step_count_within_the_bounds():
    error, depth = read(4, 1.0, 1.0, 2.0, 6)
    ref_error, ref_depth = reference(4, 1.0, 1.0, 2.0, 6)
    assert np.isclose(error, ref_error, atol=1e-6), (
        f"With 6 steps your max error is {error:.4f}; compare exact and Trotter at every instant k · dt, not only at T."
    )
    assert depth == ref_depth, (
        f"Your depth is {depth!r}; measure the 6-step circuit with measure_all transpiled for FakeFez "
        "with optimization_level=1 and seed_transpiler=7."
    )
    steps = choose_steps(4, 1.0, 1.0, 2.0)
    e, d = reference(4, 1.0, 1.0, 2.0, steps) if isinstance(steps, int) and steps > 0 else (1.0, 0)
    assert e < 0.02 and d <= 200, f"`choose_steps` picks {steps!r} steps: max error {e:.4f} and depth {d}."


def test_three_spins():
    error, _ = read(3, 0.8, 1.2, 1.5, 4)
    assert np.isclose(error, reference(3, 0.8, 1.2, 1.5, 4)[0], atol=1e-6), (
        f"With n = 3, J = 0.8, h = 1.2, T = 1.5 and steps = 4, `evaluate` gives a max error of {round(error, 4)}."
    )
