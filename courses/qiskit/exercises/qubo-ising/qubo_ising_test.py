import ast

import numpy as np

from qubo_ising import qubo_to_ising


def energies(qubo):
    hamiltonian, constant = qubo_to_ising(qubo, 3)
    diagonal = np.real(np.diag(hamiltonian.to_matrix()))
    direct = [
        sum(
            coefficient * np.prod([bits[i] for i in ast.literal_eval(indices)])
            for indices, coefficient in qubo.items()
        )
        for k in range(8)
        for bits in [[(k >> i) & 1 for i in range(3)]]
    ]
    return constant, diagonal.tolist(), direct


def test_all_eight_energies_match_for_linear_and_quadratic_terms():
    qubo = {"()": 0.5, "(0,)": -1.0, "(1,)": 0.25, "(0, 1)": 2.0}
    constant, diagonal, direct = energies(qubo)
    assert np.allclose(np.array(diagonal) + constant, direct), (
        f"With qubo = {qubo}, `qubo_to_ising` returns constant = {constant}."
    )


def test_other_qubo():
    qubo = {"()": -0.2, "(2,)": 1.5, "(0, 2)": -0.8}
    constant, diagonal, direct = energies(qubo)
    assert np.allclose(np.array(diagonal) + constant, direct), (
        f"With qubo = {qubo}, `qubo_to_ising` returns constant = {constant}."
    )
