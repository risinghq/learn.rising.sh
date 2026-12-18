from convolve import convolve


def test_the_kernel_is_flipped():
    assert convolve([1, 2], [3, 4]) == [3, 10, 8], "convolve([1, 2], [3, 4]) is [3, 10, 8]."


def test_the_result_is_longer_than_either_input():
    got = convolve([1.0] * 5, [1.0] * 3)
    assert len(got) == 7, f"Five and three samples give seven, got {len(got)}."


def test_a_single_one_copies_the_signal():
    assert convolve([4, 5, 6], [1]) == [4, 5, 6], "A kernel of [1] leaves the signal alone."


def test_a_delayed_one_shifts_the_signal():
    got = convolve([4, 5, 6], [0, 0, 1])
    assert got == [0, 0, 4, 5, 6], f"A delay of two shifts the signal by two, got {got!r}."


def test_the_two_inputs_swap_roles():
    a, b = [1, -2, 3, 0.5], [2, 1, -1]
    assert convolve(a, b) == convolve(b, a), "Convolution is symmetric in its inputs."


def test_a_moving_average_of_a_step():
    got = convolve([0, 0, 1, 1, 1, 1], [0.5, 0.5])
    assert got == [0, 0, 0.5, 1, 1, 1, 0.5], f"A two-point average smooths the edges, got {got!r}."


def test_the_asymmetric_kernel_is_not_reversed():
    got = convolve([1, 0, 0], [1, 2, 3])
    assert got == [1, 2, 3, 0, 0], f"An impulse reproduces the kernel in order, got {got!r}."


def test_the_inputs_are_unchanged():
    a, b = [1, 2, 3], [4, 5]
    convolve(a, b)
    assert a == [1, 2, 3] and b == [4, 5], "Do not change the lists you are given."
