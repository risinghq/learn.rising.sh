import pytest

from next_step_size import next_step_size


def test_an_error_on_the_tolerance_shrinks_the_step_by_the_safety_factor():
    got = next_step_size(0.1, 1e-6, 1e-6)
    assert got == pytest.approx(0.09), f"Expected 0.09, got {got}."


def test_a_large_error_shrinks_the_step_by_the_fifth_root():
    got = next_step_size(0.1, 32e-6, 1e-6)
    assert got == pytest.approx(0.1 * 0.9 / 2), f"Expected 0.045, got {got}."


def test_a_small_error_grows_the_step_by_the_fifth_root():
    got = next_step_size(0.1, 1e-6 / 32, 1e-6)
    assert got == pytest.approx(0.1 * 0.9 * 2), f"Expected 0.18, got {got}."


def test_the_step_grows_by_at_most_five_times():
    got = next_step_size(0.1, 1e-20, 1e-6)
    assert got == pytest.approx(0.5), f"Expected 0.5, got {got}."


def test_the_step_shrinks_by_at_most_five_times():
    got = next_step_size(0.1, 1.0, 1e-6)
    assert got == pytest.approx(0.02), f"Expected 0.02, got {got}."
