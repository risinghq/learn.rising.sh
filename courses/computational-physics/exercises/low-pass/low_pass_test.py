from math import pi, sin

from low_pass import low_pass


def mixed():
    return [sin(2 * pi * 3 * k / 32) + sin(2 * pi * 10 * k / 32) for k in range(32)]


def tone(freq):
    return [sin(2 * pi * freq * k / 32) for k in range(32)]


def rounded(values):
    return [round(v, 4) for v in values]


def test_the_high_tone_goes():
    got = rounded(low_pass(mixed(), 5))
    assert got == rounded(tone(3)), f"A cutoff of 5 keeps only the 3 Hz tone, got {got!r}."


def test_the_low_tone_goes_with_a_high_pass_cut():
    got = rounded(low_pass(mixed(), 2))
    assert got == [0.0] * 32, f"A cutoff of 2 removes both tones, got {got!r}."


def test_a_tone_at_the_cutoff_stays():
    got = rounded(low_pass(mixed(), 3))
    assert got == rounded(tone(3)), f"A bin at the cutoff is kept, got {got!r}."


def test_a_wide_cutoff_changes_nothing():
    got = rounded(low_pass(mixed(), 16))
    assert got == rounded(mixed()), f"A cutoff of 16 keeps everything, got {got!r}."


def test_a_steady_offset_survives():
    samples = [4.0 + v for v in tone(12)]
    got = rounded(low_pass(samples, 4))
    assert got == [4.0] * 32, f"Bin 0 is the average and stays, got {got!r}."


def test_the_result_is_real_numbers():
    got = low_pass(mixed(), 5)
    assert all(isinstance(v, float) for v in got), f"Return floats, not complex numbers, got {got[:2]!r}."
