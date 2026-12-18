import numpy as np

from gauss_newton import gauss_newton_step

T = np.linspace(0.0, 4.0, 20)
Y = 3.0 * np.exp(-0.8 * T)


def test_the_truth_is_a_fixed_point():
    a, k = gauss_newton_step(T, Y, 3.0, 0.8)
    assert np.isclose(a, 3.0) and np.isclose(k, 0.8), "With zero residual the step is zero."


def test_a_step_moves_toward_the_truth():
    a, k = gauss_newton_step(T, Y, 2.0, 0.5)
    assert abs(a - 3.0) < 1.0 and abs(k - 0.8) < 0.3, "One step must shrink both errors."


def test_both_parameters_move():
    a, k = gauss_newton_step(T, Y, 2.0, 0.5)
    assert a != 2.0 and k != 0.5, "Update both a and k."


def test_matches_a_reference_step():
    a0, k0 = 2.5, 0.6
    e = np.exp(-k0 * T)
    J = np.column_stack([e, -a0 * T * e])
    d, *_ = np.linalg.lstsq(J, Y - a0 * e, rcond=None)
    a, k = gauss_newton_step(T, Y, a0, k0)
    assert np.allclose([a, k], [a0 + d[0], k0 + d[1]]), (
        "Solve the normal equations of the linearised problem."
    )


def test_ten_steps_converge_on_noiseless_data():
    a, k = 1.0, 0.3
    for _ in range(10):
        a, k = gauss_newton_step(T, Y, a, k)
    assert np.isclose(a, 3.0, atol=1e-6) and np.isclose(k, 0.8, atol=1e-6), (
        "Repeated steps reach the exact parameters."
    )


def test_works_with_a_negative_amplitude():
    y = -2.0 * np.exp(-1.0 * T)
    a, k = 0.0, 0.0
    a, k = -1.5, 0.8
    for _ in range(12):
        a, k = gauss_newton_step(T, y, a, k)
    assert np.isclose(a, -2.0, atol=1e-6) and np.isclose(k, 1.0, atol=1e-6), (
        "The sign of a enters the derivative with respect to k."
    )
