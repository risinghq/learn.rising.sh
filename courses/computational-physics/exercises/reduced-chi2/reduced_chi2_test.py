import numpy as np

from reduced_chi2 import reduced_chi2


def test_unit_residuals_with_unit_errors():
    y = np.array([1.0, 2.0, 3.0, 4.0])
    got = reduced_chi2(y + 1.0, y, 1.0, 0)
    assert np.isclose(got, 1.0), (
        "Each residual is one sigma, so chi2 = 4 over 4 degrees of freedom."
    )


def test_parameters_reduce_the_degrees_of_freedom():
    y = np.zeros(6)
    got = reduced_chi2(y + 2.0, y, 1.0, 2)
    assert np.isclose(got, 24.0 / 4.0), "chi2 is 6 * 4 = 24 and dof is 6 - 2 = 4."


def test_sigma_enters_squared():
    y = np.zeros(4)
    got = reduced_chi2(y + 2.0, y, 2.0, 0)
    assert np.isclose(got, 1.0), "A residual of 2 with sigma 2 is one sigma."


def test_each_point_uses_its_own_sigma():
    y = np.zeros(3)
    got = reduced_chi2(np.array([1.0, 2.0, 3.0]), y, np.array([1.0, 2.0, 3.0]), 0)
    assert np.isclose(got, 1.0), "Residual over sigma is 1 at every point."


def test_perfect_fit_gives_zero():
    y = np.array([1.0, 5.0, 2.0])
    assert reduced_chi2(y, y, 0.5, 1) == 0.0, "No residual, no chi-squared."


def test_sign_of_the_residual_does_not_matter():
    y = np.array([1.0, 1.0, 1.0, 1.0])
    up = reduced_chi2(y + 0.5, y, 0.5, 1)
    down = reduced_chi2(y - 0.5, y, 0.5, 1)
    assert np.isclose(up, down) and up > 0, "Residuals are squared."
