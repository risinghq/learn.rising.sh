import numpy as np

from milestone1_hamiltonian import hamiltonian


def test_two_spins_and_three_terms():
    got = hamiltonian(1.0, 0.5)
    expected = np.array([[1.0, 0.5, 0.5, 0], [0.5, -1.0, 0, 0.5], [0.5, 0, -1.0, 0.5], [0, 0.5, 0.5, 1.0]])
    assert got.num_qubits == 2 and np.allclose(got.to_matrix(), expected), (
        f"With J = 1.0 and h = 0.5, `hamiltonian` returns {got}."
    )


def test_other_parameters():
    got = hamiltonian(-0.3, 1.2)
    expected = np.array([[-0.3, 1.2, 1.2, 0], [1.2, 0.3, 0, 1.2], [1.2, 0, 0.3, 1.2], [0, 1.2, 1.2, -0.3]])
    assert np.allclose(got.to_matrix(), expected), (
        f"With J = -0.3 and h = 1.2, `hamiltonian` returns {got.to_matrix().tolist()}."
    )
