import numpy as np
import pytest

from hamiltonian_matrix import hamiltonian_matrix


def test_free_particle_on_four_points():
    got = np.asarray(hamiltonian_matrix([0.0] * 4, 0.5))
    expected = np.array(
        [
            [4.0, -2.0, 0.0, 0.0],
            [-2.0, 4.0, -2.0, 0.0],
            [0.0, -2.0, 4.0, -2.0],
            [0.0, 0.0, -2.0, 4.0],
        ]
    )
    assert got == pytest.approx(expected), f"Expected\n{expected}\ngot\n{got}."


def test_potential_goes_on_the_diagonal_only():
    got = np.asarray(hamiltonian_matrix([1.0, 2.0, 3.0], 1.0))
    expected = np.array([[2.0, -0.5, 0.0], [-0.5, 3.0, -0.5], [0.0, -0.5, 4.0]])
    assert got == pytest.approx(expected), f"Expected\n{expected}\ngot\n{got}."


def test_matrix_is_symmetric():
    got = np.asarray(hamiltonian_matrix([0.3, -1.0, 2.0, 0.5, 0.0], 0.2))
    assert got == pytest.approx(got.T), "Expected a symmetric matrix."


def test_lowest_level_of_a_box():
    n, h = 99, 0.01
    box = np.asarray(hamiltonian_matrix([0.0] * n, h))
    lowest = np.linalg.eigvalsh(box)[0]
    exact = np.pi**2 / 2
    assert lowest == pytest.approx(exact, rel=1e-3), f"Expected {exact}, got {lowest}."
