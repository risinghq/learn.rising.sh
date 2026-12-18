import math

import pytest

from numerov_step import numerov_step


def test_a_sine_wave_continues_as_a_sine_wave():
    k, h = 2.0, 0.1
    got = numerov_step(
        math.sin(0.0), math.sin(k * h), k * k, k * k, k * k, h
    )
    assert got == pytest.approx(math.sin(2 * k * h), abs=1e-6), (
        f"Expected {math.sin(2 * k * h):.8f}, got {got:.8f}."
    )


def test_the_three_points_may_have_three_different_k2():
    psi_prev, psi_now = 0.3, 0.7
    k2_prev, k2_now, k2_next, h = 1.0, 4.0, 9.0, 0.2
    got = numerov_step(psi_prev, psi_now, k2_prev, k2_now, k2_next, h)
    c = h * h / 12
    residual = (
        (1 + c * k2_next) * got
        - 2 * (1 - 5 * c * k2_now) * psi_now
        + (1 + c * k2_prev) * psi_prev
    )
    assert residual == pytest.approx(0.0, abs=1e-12), (
        f"The Numerov relation leaves a residual of {residual}."
    )


def test_with_k2_zero_the_wave_goes_straight_on():
    got = numerov_step(1.0, 2.0, 0.0, 0.0, 0.0, 0.5)
    assert got == pytest.approx(3.0), f"Expected 3.0, got {got}."
