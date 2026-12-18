from pytest import approx

from block_error import block_error


def test_blocks_of_two():
    got = block_error([1, 3, 2, 4, 3, 5], 2)
    assert got == approx(0.57735, rel=1e-4), f"Expected 0.57735, got {got}."


def test_blocks_of_three():
    got = block_error([1, 3, 2, 4, 3, 5], 3)
    assert got == approx(1.0), f"Expected 1.0, got {got}."


def test_leftover_values_are_dropped():
    got = block_error([1, 3, 2, 4, 3, 5, 100], 2)
    assert got == approx(0.57735, rel=1e-4), f"Expected 0.57735, got {got}."


def test_blocks_of_one_are_the_plain_error():
    got = block_error([1, 3], 1)
    assert got == approx(1.0), f"Expected 1.0, got {got}."
