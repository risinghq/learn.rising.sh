import numpy as np
from qiskit import QuantumCircuit
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez
from scipy.linalg import expm

from milestone8_start import start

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


def circuit(n, J, h, dt, steps):
    qc = QuantumCircuit(n)
    for _ in range(steps):
        for a in range(0, n - 1, 2):
            qc.rzz(2 * J * dt, a, a + 1)
        for a in range(1, n - 1, 2):
            qc.rzz(2 * J * dt, a, a + 1)
        for a in range(n):
            qc.rx(2 * h * dt, a)
    return qc


def depth(qc):
    return generate_preset_pass_manager(optimization_level=1, backend=FakeFez(), seed_transpiler=1).run(qc).depth()


def read(n, J, h, dt, steps):
    got = start(n, J, h, dt, steps)
    assert isinstance(got, dict) and {"exact", "trotter", "depth"} <= set(got), (
        f"`start` must return a dictionary with exact, trotter and depth, and it returns {got!r}."
    )
    return float(got["exact"]), float(got["trotter"]), got["depth"]


def test_six_spins_exact_trotter_and_depth_on_fakefez():
    e, t, d = read(6, 1.0, 0.5, 0.2, 4)
    assert np.isclose(e, exact(6, 1.0, 0.5, 0.2, 4)[-1], atol=1e-6), (
        f"Your exact magnetization at t = 0.8 is {e:.4f}; evolve |000000⟩ with e^(-iHt), t = dt · steps."
    )
    assert np.isclose(t, trotter(6, 1.0, 0.5, 0.2, 4)[-1], atol=1e-6), (
        f"Your Trotter magnetization is {t:.4f}; measure M on the state of the 4-step circuit."
    )
    assert abs(e - t) < 0.01, f"Exact {e:.4f} and Trotter {t:.4f} differ by more than 0.01."
    assert d == depth(circuit(6, 1.0, 0.5, 0.2, 4)), (
        f"Your depth is {d!r}; transpile the 4-step circuit for FakeFez with optimization_level=1 and seed_transpiler=1."
    )


def test_four_spins():
    e, t, _ = read(4, 0.8, 1.0, 0.25, 3)
    assert np.isclose(e, exact(4, 0.8, 1.0, 0.25, 3)[-1], atol=1e-6) and np.isclose(t, trotter(4, 0.8, 1.0, 0.25, 3)[-1], atol=1e-6), (
        f"With n = 4, J = 0.8, h = 1.0, dt = 0.25 and steps = 3, `start` gives exact = {round(e, 4)} and trotter = {round(t, 4)}."
    )
