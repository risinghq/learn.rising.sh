import numpy as np

from milestone2_hamiltonian import hamiltonian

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


def matrix(n, J, h):
    return np.asarray(hamiltonian(n, J, h).to_matrix())


def diagonal(m):
    return np.round(np.real(np.diag(m)), 3).tolist()


def test_five_spins_match_the_open_chain():
    got = matrix(5, 1.0, 0.5)
    want = bonds(5, 1.0) + field(5, 0.5)
    assert got.shape == want.shape, f"With n = 5, `hamiltonian` acts on {int(np.log2(len(got)))} qubits."
    assert np.allclose(got, want), (
        f"With n = 5, J = 1.0 and h = 0.5, the diagonal of your Hamiltonian starts {diagonal(got)[:8]} "
        f"and the chain's starts {diagonal(want)[:8]}."
    )


def test_three_spins_with_a_negative_coupling():
    got = matrix(3, -0.3, 1.2)
    assert np.allclose(got, bonds(3, -0.3) + field(3, 1.2)), (
        f"With n = 3, J = -0.3 and h = 1.2, the diagonal of `hamiltonian` is {diagonal(got)}."
    )
