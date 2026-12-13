import numpy as np
from qiskit.providers.fake_provider import GenericBackendV2
from scipy.linalg import expm

from circuits import operator, unsupported

from fractional_chain import transpile_chain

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


def exact_trotter(n, J, h, dt, steps):
    step = expm(-1j * dt * field(n, h)) @ expm(-1j * dt * links(n, J))
    return np.linalg.matrix_power(step, steps)


def equal_up_to_phase(a, b):
    return a.shape == b.shape and np.isclose(abs(np.vdot(a, b)) / len(a), 1, atol=1e-6)


def backend(n, fractional):
    basis = ["cz", "rz", "sx", "x"] + (["rx", "rzz"] if fractional else [])
    return GenericBackendV2(n, basis_gates=basis, seed=1)


def check(n, J, h, dt, steps, fractional):
    got = transpile_chain(n, J, h, dt, steps, fractional)
    outside = unsupported(got, backend(n, fractional).target)
    assert not outside, (
        f"With fractional = {fractional}, your circuit uses operations the backend cannot run: {outside}."
    )
    u = np.asarray(operator(got).data)
    assert equal_up_to_phase(u, exact_trotter(n, J, h, dt, steps)), (
        f"With n = {n}, J = {J}, h = {h}, dt = {dt}, steps = {steps} and fractional = {fractional}, "
        f"`transpile_chain` takes |0…0⟩ to the probabilities {np.round(np.abs(u[:, 0]) ** 2, 3).tolist()[:4]}…"
    )
    return got


def test_four_spins_have_36_cz_or_18_rzz_with_the_same_evolution_and_less_duration():
    conv = check(4, 1.0, 0.5, 0.2, 6, False)
    frac = check(4, 1.0, 0.5, 0.2, 6, True)
    cz = conv.count_ops().get("cz", 0)
    assert cz == 36, (
        f"The conventional circuit has {cz} cz; each rzz becomes 2 cz, and 3 links times 6 steps give 36."
    )
    ops = dict(frac.count_ops())
    assert ops.get("cz", 0) == 0 and ops.get("rzz", 0) == 18, (
        f"The fractional circuit has the gates {ops}; each link of each step must end up as one rzz."
    )
    slow = conv.estimate_duration(backend(4, False).target, unit="s")
    fast = frac.estimate_duration(backend(4, True).target, unit="s")
    assert fast < slow, f"The fractional circuit lasts {fast * 1e6:.2f} µs and the conventional one {slow * 1e6:.2f} µs."


def test_three_spins():
    check(3, 0.6, 1.1, 0.2, 3, False)
    check(3, 0.6, 1.1, 0.2, 3, True)
