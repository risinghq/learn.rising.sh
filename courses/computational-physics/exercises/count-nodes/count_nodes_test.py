import numpy as np

from count_nodes import count_nodes


def test_no_change_means_no_node():
    got = count_nodes(np.array([1.0, 2.0, 3.0, 2.0]))
    assert got == 0, f"Expected 0, got {got}."


def test_each_sign_change_is_one_node():
    got = count_nodes(np.array([1.0, -1.0, 2.0, 3.0, -4.0]))
    assert got == 3, f"Expected 3, got {got}."


def test_a_zero_value_is_not_a_sign():
    got = count_nodes(np.array([1.0, 0.0, -1.0]))
    assert got == 1, f"Expected 1, got {got}."
    got = count_nodes(np.array([0.0, 1.0, 2.0, 0.0]))
    assert got == 0, f"Expected 0, got {got}."


def test_it_counts_the_nodes_of_a_sine_and_returns_an_int():
    x = np.linspace(0.0, 1.0, 400)
    got = count_nodes(np.sin(4 * np.pi * x + 0.1))
    assert got == 4, f"Expected 4, got {got}."
    assert isinstance(got, int), f"Expected an int, got {type(got).__name__}."
