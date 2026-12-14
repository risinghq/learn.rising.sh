import pytest
from pytest import approx

from final_error import final_error


def test_euler_with_a_coarse_step():
    got = final_error("euler", 0.1)
    assert got == approx(0.030488144031860176, abs=1e-6), (
        f"With method = 'euler' and dt = 0.1, final_error returns {got!r}."
    )


def test_euler_with_a_fine_step():
    got = final_error("euler", 0.01)
    assert got == approx(0.002736328464211346, abs=1e-6), (
        f"With method = 'euler' and dt = 0.01, final_error returns {got!r}."
    )


def test_leapfrog_with_a_coarse_step():
    got = final_error("leapfrog", 0.1)
    assert got == approx(0.00035105493463116755, abs=1e-7), (
        f"With method = 'leapfrog' and dt = 0.1, final_error returns {got!r}."
    )


def test_leapfrog_with_a_fine_step():
    got = final_error("leapfrog", 0.01)
    assert got == approx(3.5061732379659816e-06, abs=1e-8), (
        f"With method = 'leapfrog' and dt = 0.01, final_error returns {got!r}."
    )


def test_unknown_method():
    with pytest.raises(ValueError):
        final_error("rk4", 0.1)
