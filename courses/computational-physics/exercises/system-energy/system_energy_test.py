import numpy as np
from pytest import approx

from system_energy import energy


def test_two_bodies_at_rest_hold_only_potential_energy():
    got = energy(np.array([[0.0, 0.0], [2.0, 0.0]]), np.zeros((2, 2)), np.array([1.0, 3.0]))
    assert got == approx(-1.5), (
        f"Masses 1 and 3 at rest, 2 apart, have E = -1·3/2 = -1.5. energy returns {got!r}."
    )


def test_one_moving_body_holds_only_kinetic_energy():
    got = energy(np.array([[4.0, 1.0]]), np.array([[3.0, 4.0]]), np.array([2.0]))
    assert got == approx(25.0), (
        f"Mass 2 moving at (3, 4) has E = ½·2·5² = 25. energy returns {got!r}."
    )


def test_three_bodies_count_each_pair_once():
    positions = np.array([[0.0, 0.0], [3.0, 0.0], [0.0, 4.0]])
    velocities = np.array([[1.0, 0.0], [0.0, -1.0], [0.5, 0.5]])
    masses = np.array([1.0, 2.0, 2.0])
    kinetic = 0.5 * 1.0 + 0.5 * 2.0 + 0.5 * 2.0 * 0.5
    potential = -(1 * 2 / 3 + 1 * 2 / 4 + 2 * 2 / 5)
    got = energy(positions, velocities, masses)
    assert got == approx(kinetic + potential), (
        f"Masses {masses.tolist()} at {positions.tolist()} with velocities "
        f"{velocities.tolist()} have E = {kinetic + potential:.4f}. energy returns {got!r}."
    )


def test_the_figure_eight_has_its_known_energy():
    x1 = np.array([-0.97000436, 0.24308753])
    v3 = np.array([-0.93240737, -0.86473146])
    positions = np.array([x1, -x1, [0.0, 0.0]])
    velocities = np.array([-v3 / 2, -v3 / 2, v3])
    got = energy(positions, velocities, np.ones(3))
    assert got == approx(-1.28714199, abs=1e-7), (
        f"The figure-eight start from the lesson has E = -1.28714199. energy returns {got!r}."
    )
