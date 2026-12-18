import numpy as np

from propagate import propagate


def test_a_sum_adds_in_quadrature():
    got = propagate(lambda v: v[0] + v[1], np.array([1.0, 2.0]), np.array([3.0, 4.0]))
    assert np.isclose(got, 5.0, rtol=1e-6), "Errors 3 and 4 combine to 5, not 7."


def test_a_product():
    got = propagate(lambda v: v[0] * v[1], np.array([2.0, 3.0]), np.array([0.1, 0.2]))
    assert np.isclose(got, 0.5, rtol=1e-6), "Partials are 3 and 2, so sqrt(0.3**2 + 0.4**2) = 0.5."


def test_a_power_law():
    got = propagate(lambda v: v[0] ** 2, np.array([3.0]), np.array([0.1]))
    assert np.isclose(got, 0.6, rtol=1e-6), "d(x^2)/dx = 2x = 6."


def test_a_ratio_uses_both_variables():
    got = propagate(lambda v: v[0] / v[1], np.array([6.0, 2.0]), np.array([0.3, 0.2]))
    expected = np.sqrt((0.3 / 2.0) ** 2 + (6.0 * 0.2 / 4.0) ** 2)
    assert np.isclose(got, expected, rtol=1e-6), "Both partial derivatives of x/y count."


def test_a_scalar_sigma_applies_to_every_value():
    got = propagate(lambda v: np.sum(v), np.ones(4), 0.5)
    assert np.isclose(got, 1.0, rtol=1e-6), "Four values with sigma 0.5 sum to sigma 1."


def test_the_last_variable_counts():
    got = propagate(lambda v: v[2], np.array([1.0, 1.0, 1.0]), np.array([0.0, 0.0, 0.7]))
    assert np.isclose(got, 0.7, rtol=1e-6), "Every entry of x is a variable."


def test_a_curved_function_needs_a_small_step():
    got = propagate(lambda v: np.exp(v[0]), np.array([1.0]), np.array([1.0]))
    assert np.isclose(got, np.e, rtol=1e-6), "The central difference must use the step h."


def test_h_is_the_step():
    calls = []

    def f(v):
        calls.append(v[0])
        return v[0]

    propagate(f, np.array([1.0]), 1.0, h=0.25)
    assert sorted(calls) == [0.75, 1.25], "Evaluate f at x - h and x + h."


def test_x_is_left_alone():
    x = np.array([1.0, 2.0])
    propagate(lambda v: v[0] * v[1], x, 0.1)
    assert np.array_equal(x, [1.0, 2.0]), "Work on a copy."
