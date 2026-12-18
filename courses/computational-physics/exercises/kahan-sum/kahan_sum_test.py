import pytest

from kahan_sum import kahan_sum


def test_a_few_numbers_add_up():
    assert kahan_sum([1.0, 2.0, 3.5]) == 6.5, "Expected 6.5."


def test_an_empty_list_sums_to_zero():
    assert kahan_sum([]) == 0.0, "Expected 0.0."


def test_a_million_tenths_add_up_to_a_hundred_thousand():
    got = kahan_sum([0.1] * 1_000_000)
    assert abs(got - 100000.0) < 1e-9, f"The error is {abs(got - 100000.0):.1e}. Kahan should be exact here."


def test_tiny_terms_are_not_lost_next_to_one():
    got = kahan_sum([1.0] + [1e-16] * 100_000)
    assert got == pytest.approx(1.00000000001, abs=1e-15), f"Expected 1.00000000001, got {got!r}."
