from hann_window import hann_window


def rounded(values):
    return [round(v, 4) for v in values]


def test_the_weights_of_eight_ones():
    got = rounded(hann_window([1.0] * 8))
    want = [0.0, 0.1464, 0.5, 0.8536, 1.0, 0.8536, 0.5, 0.1464]
    assert got == want, f"Eight ones give the weights themselves, got {got!r}."


def test_the_first_sample_is_removed():
    got = hann_window([5.0] * 16)[0]
    assert got == 0.0, f"The first weight is 0, got {got!r}."


def test_the_middle_keeps_its_value():
    got = hann_window([3.0] * 16)[8]
    assert round(got, 6) == 3.0, f"The weight at k = N / 2 is 1, got {got!r}."


def test_each_sample_scales_by_its_own_weight():
    got = rounded(hann_window([2.0, 4.0, 6.0, 8.0]))
    assert got == [0.0, 2.0, 6.0, 4.0], f"Weights for N = 4 are 0, 0.5, 1, 0.5, got {got!r}."


def test_the_window_is_not_symmetric():
    got = hann_window([1.0] * 8)
    assert got[-1] > 0, f"The last weight is not 0 for N in the denominator, got {got[-1]!r}."


def test_the_input_is_left_alone():
    samples = [1.0, 2.0, 3.0, 4.0]
    hann_window(samples)
    assert samples == [1.0, 2.0, 3.0, 4.0], f"The input list changed to {samples!r}."


def test_it_returns_a_new_list_of_the_same_length():
    samples = [1.0] * 10
    got = hann_window(samples)
    assert got is not samples and len(got) == 10, f"Return a new list of 10 values, got {got!r}."
