from math import sqrt

from pytest import approx

from importance_sample import importance_integrate


def test_a_perfect_density_gives_a_constant_weight():
    got = importance_integrate(
        lambda x: 1 / sqrt(x),
        lambda x: 1 / (2 * sqrt(x)),
        lambda u: u * u,
        [0.25, 0.64, 0.81],
    )
    assert got == approx(2.0), f"Expected 2.0, got {got}."


def test_a_linear_density():
    got = importance_integrate(
        lambda x: x,
        lambda x: 2 * x,
        lambda u: sqrt(u),
        [0.25, 0.81],
    )
    assert got == approx(0.5), f"Expected 0.5, got {got}."


def test_the_points_follow_the_density():
    got = importance_integrate(
        lambda x: x * x,
        lambda x: 2 * x,
        lambda u: sqrt(u),
        [0.25, 0.81],
    )
    assert got == approx(0.35), f"Expected 0.35, got {got}."
