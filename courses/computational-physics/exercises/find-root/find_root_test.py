import math

import pytest

from find_root import find_root


def test_it_finds_the_square_root_of_two():
    got = find_root(lambda x: x * x - 2, 0.0, 2.0)
    assert got == pytest.approx(math.sqrt(2), abs=1e-9), (
        f"Expected {math.sqrt(2):.10f}, got {got:.10f}."
    )


def test_it_works_when_the_function_falls_across_the_root():
    got = find_root(math.cos, 0.0, 3.0)
    assert got == pytest.approx(math.pi / 2, abs=1e-9), (
        f"Expected {math.pi / 2:.10f}, got {got:.10f}."
    )


def test_the_interval_may_be_given_with_the_root_near_the_top():
    got = find_root(lambda x: x - 9.99, 0.0, 10.0)
    assert got == pytest.approx(9.99, abs=1e-9), f"Expected 9.99, got {got}."


def test_the_midpoint_is_within_half_the_tolerance():
    got = find_root(lambda x: x - 0.99, 0.0, 1.0, tol=0.1)
    assert abs(got - 0.99) <= 0.05 + 1e-12, (
        f"Error {abs(got - 0.99):.4f} is above half the tolerance."
    )
    assert abs(got - 0.99) > 1e-6, "The tolerance was ignored; it ran to full accuracy."
