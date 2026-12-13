import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime.fake_provider import FakeFez
from scipy.linalg import expm

from milestone8_absorb import absorb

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
    got = absorb(n, J, h, dt, steps)
    assert isinstance(got, (list, tuple)) and len(got) == 3, f"`absorb` must return (k, short, observable) and it returns {got!r}."
    k, short, observable = got
    assert isinstance(short, QuantumCircuit) and observable is not None, (
        f"`absorb` returns short = {short!r} and observable = {observable!r}; they must be a circuit and a SparsePauliOp."
    )
    value = float(np.real(Statevector(short).expectation_value(observable)))
    return k, short, observable, value


def test_six_spins_absorbs_layers_keeping_the_value_with_few_terms_and_less_depth():
    k, short, observable, value = read(6, 1.0, 0.5, 0.2, 4)
    assert np.isclose(value, trotter(6, 1.0, 0.5, 0.2, 4)[-1], atol=1e-8), (
        f"With k = {k!r}, the short circuit and its observable give {value:.6f}, and the full circuit gives "
        f"{trotter(6, 1.0, 0.5, 0.2, 4)[-1]:.6f}. The short circuit is the layers you did not absorb, in their order."
    )
    assert len(observable) <= 100, f"With k = {k!r}, your observable has {len(observable)} terms."
    d = depth(short)
    assert d <= 0.75 * depth(circuit(6, 1.0, 0.5, 0.2, 4)), (
        f"With k = {k!r}, your short circuit has depth {d} on FakeFez; it needs to drop to 3/4 of the full one."
    )


def test_four_spins():
    k, short, observable, value = read(4, 0.8, 1.0, 0.25, 3)
    assert np.isclose(value, trotter(4, 0.8, 1.0, 0.25, 3)[-1], atol=1e-8), (
        f"With n = 4, J = 0.8, h = 1.0, dt = 0.25 and steps = 3, `absorb` picks k = {k!r} and the short circuit gives {value:.6f}."
    )
