import numpy as np

from fit_line import fit_line


def test_exact_line_is_recovered():
    x = np.array([0.0, 1.0, 2.0, 3.0])
    m, b = fit_line(x, 2.0 * x + 1.0)
    assert np.isclose(m, 2.0) and np.isclose(b, 1.0), (
        "Four points on y = 2x + 1 give slope 2 and intercept 1."
    )


def test_slope_comes_first():
    x = np.array([0.0, 1.0, 2.0])
    m, b = fit_line(x, 5.0 + 0.5 * x)
    assert np.isclose(m, 0.5) and np.isclose(b, 5.0), "Return (slope, intercept), in that order."


def test_flat_data_has_zero_slope():
    m, b = fit_line(np.arange(5.0), np.full(5, 3.0))
    assert np.isclose(m, 0.0) and np.isclose(b, 3.0), "A constant y is a flat line."


def test_noisy_data_matches_the_least_squares_line():
    rng = np.random.default_rng(4)
    x = np.linspace(0, 10, 25)
    y = 1.5 - 0.7 * x + rng.normal(0, 0.4, 25)
    m, b = fit_line(x, y)
    ref = np.polyfit(x, y, 1)
    assert np.allclose([m, b], ref), "The minimum of the squared error is unique."


def test_line_passes_through_the_mean_point():
    rng = np.random.default_rng(9)
    x = rng.uniform(-3, 3, 12)
    y = rng.normal(0, 1, 12)
    m, b = fit_line(x, y)
    assert np.isclose(m * x.mean() + b, y.mean()), (
        "The least squares line passes through (xbar, ybar)."
    )


def test_the_error_is_vertical():
    x = np.array([0.0, 1.0, 2.0, 3.0, 4.0])
    y = np.array([0.0, 1.0, 1.0, 3.0, 3.0])
    m, _ = fit_line(x, y)
    assert np.isclose(m, np.polyfit(x, y, 1)[0]), (
        "Regressing x on y gives a different, steeper slope."
    )


def test_inputs_are_left_alone():
    x = np.array([1.0, 2.0, 3.0])
    y = np.array([2.0, 4.0, 7.0])
    fit_line(x, y)
    assert np.array_equal(x, [1.0, 2.0, 3.0]) and np.array_equal(y, [2.0, 4.0, 7.0]), (
        "Do not change the inputs."
    )
