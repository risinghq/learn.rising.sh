from math import cos, pi, sin

from dft import dft


def close(got, want):
    return len(got) == len(want) and all(abs(g - w) < 1e-9 for g, w in zip(got, want))


def test_a_spike_is_flat():
    got = dft([1, 0, 0, 0])
    assert close(got, [1, 1, 1, 1]), f"A single spike has equal bins, got {got!r}."


def test_a_constant_is_one_bin():
    got = dft([1, 1, 1, 1])
    assert close(got, [4, 0, 0, 0]), f"A constant lands in bin 0, got {got!r}."


def test_a_delayed_spike_turns_in_phase():
    got = dft([0, 1, 0, 0])
    assert close(got, [1, -1j, -1, 1j]), f"A spike at k = 1 gives [1, -i, -1, i], got {got!r}."


def test_a_cosine_has_two_bins():
    samples = [cos(2 * pi * 3 * k / 16) for k in range(16)]
    got = dft(samples)
    want = [0.0] * 16
    want[3] = 8.0
    want[13] = 8.0
    assert close(got, want), f"A cosine of 3 cycles has bins 3 and 13 of size 8, got {got!r}."


def test_a_sine_has_an_imaginary_bin():
    samples = [sin(2 * pi * 2 * k / 8) for k in range(8)]
    got = dft(samples)
    assert abs(got[2] - (-4j)) < 1e-9, f"A sine of 2 cycles gives -4i in bin 2, got {got[2]!r}."
    assert abs(got[6] - 4j) < 1e-9, f"and +4i in bin 6, got {got[6]!r}."
