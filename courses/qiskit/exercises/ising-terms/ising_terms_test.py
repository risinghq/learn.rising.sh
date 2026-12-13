from qiskit.quantum_info import SparsePauliOp

from ising_terms import hamiltonian, prediction


def test_bet_is_the_number_of_terms_of_hamiltonian():
    assert prediction == len(hamiltonian), (
        "Your bet does not match `len(hamiltonian)`. Count the pairs of neighbors in a line of 4 spins, and the spins."
    )


def test_same_hamiltonian():
    lesson = SparsePauliOp.from_sparse_list(
        [("ZZ", [i, i + 1], 1) for i in range(3)] + [("X", [i], -1) for i in range(4)],
        num_qubits=4,
    )
    assert hamiltonian.equiv(lesson), (
        f"`hamiltonian` now has the terms {hamiltonian.to_list()}; the hamiltonian from the lesson changed."
    )
