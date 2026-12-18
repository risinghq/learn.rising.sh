import cmath
from math import pi, sin

from fft import fft


def slow(samples):
    size = len(samples)
    return [
        sum(samples[k] * cmath.exp(-2j * pi * k * n / size) for k in range(size))
        for n in range(size)
    ]


def close(got, want):
    return len(got) == len(want) and all(abs(g - w) < 1e-9 for g, w in zip(got, want))


def test_one_sample_is_its_own_transform():
    got = fft([5.0])
    assert close(got, [5.0]), f"One sample stays one sample, got {got!r}."


def test_two_samples_add_and_subtract():
    got = fft([3.0, 1.0])
    assert close(got, [4.0, 2.0]), f"[3, 1] gives [4, 2], got {got!r}."


def test_four_samples():
    got = fft([0, 1, 0, 0])
    assert close(got, [1, -1j, -1, 1j]), f"A spike at k = 1 gives [1, -i, -1, i], got {got!r}."


def test_it_matches_the_slow_transform():
    samples = [sin(0.7 * k) + 0.3 * k % 5 for k in range(32)]
    got = fft(samples)
    assert close(got, slow(samples)), "A 32-point FFT must equal the DFT sum."


def test_a_tone_has_two_bins():
    samples = [sin(2 * pi * 5 * k / 64) for k in range(64)]
    got = fft(samples)
    sizes = [round(abs(v), 4) for v in got]
    assert sizes[5] == 32.0 and sizes[59] == 32.0, f"Bins 5 and 59 hold the tone, got {sizes[5]}, {sizes[59]}."
    assert sum(sizes) == 64.0, "No other bin may hold anything."
