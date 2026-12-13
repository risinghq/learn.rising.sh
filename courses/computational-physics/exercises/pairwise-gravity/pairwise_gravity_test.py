import numpy as np
from pytest import approx

from pairwise_gravity import accelerations

SCATTERED = np.array([[0.3, -1.2], [2.0, 0.5], [-1.1, 0.9], [0.4, 2.2]])
SCATTERED_MASSES = np.array([1.0, 0.5, 3.0, 2.0])


def test_two_bodies_pull_toward_each_other():
    got = accelerations(np.array([[0.0, 0.0], [2.0, 0.0]]), np.array([1.0, 1.0]))
    assert np.asarray(got) == approx(np.array([[0.25, 0.0], [-0.25, 0.0]])), (
        f"Two unit masses at (0, 0) and (2, 0) should each feel 1/2² = 0.25 toward "
        f"the other. accelerations returns {got!r}."
    )


def test_the_heavier_partner_pulls_harder():
    got = accelerations(np.array([[0.0, 0.0], [0.0, 1.0]]), np.array([1.0, 4.0]))
    assert np.asarray(got) == approx(np.array([[0.0, 4.0], [0.0, -1.0]])), (
        f"With mass 1 at (0, 0) and mass 4 at (0, 1), the light body feels 4 and the "
        f"heavy one feels 1. accelerations returns {got!r}."
    )


def test_a_lone_body_feels_nothing():
    got = accelerations(np.array([[1.0, 2.0]]), np.array([5.0]))
    assert np.asarray(got) == approx(np.zeros((1, 2))), (
        f"One body at (1, 2) has nothing pulling on it. accelerations returns {got!r}."
    )


def test_forces_cancel_in_the_total_momentum():
    got = accelerations(SCATTERED, SCATTERED_MASSES)
    total = (SCATTERED_MASSES[:, None] * np.asarray(got)).sum(axis=0)
    assert total == approx(np.zeros(2), abs=1e-12), (
        f"For four scattered bodies the sum of mass times acceleration is {total!r}; "
        f"each pair's pulls should cancel. accelerations returns {got!r}."
    )


def test_three_bodies_match_the_pairwise_sum():
    positions = SCATTERED[:3]
    masses = SCATTERED_MASSES[:3]
    expected = np.zeros((3, 2))
    for i in range(3):
        for j in range(3):
            if i != j:
                d = positions[j] - positions[i]
                expected[i] += masses[j] * d / np.linalg.norm(d) ** 3
    got = accelerations(positions, masses)
    assert np.asarray(got) == approx(expected), (
        f"With positions {positions.tolist()} and masses {masses.tolist()}, "
        f"accelerations returns {got!r}."
    )
