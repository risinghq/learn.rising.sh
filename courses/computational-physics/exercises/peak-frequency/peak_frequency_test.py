from math import cos, pi, sin

from peak_frequency import peak_frequency


def tone(freq, rate, seconds, offset=0.0):
    count = int(rate * seconds)
    return [sin(2 * pi * freq * k / rate) + offset for k in range(count)]


def test_a_plain_tone():
    got = peak_frequency(tone(10, 64, 1), 64)
    assert got == 10.0, f"A 10 Hz tone reads 10.0, got {got!r}."


def test_the_rate_scales_the_answer():
    got = peak_frequency(tone(50, 400, 1), 400)
    assert got == 50.0, f"Bin 50 at 400 samples a second is 50.0 Hz, got {got!r}."


def test_a_longer_recording_gives_a_finer_answer():
    got = peak_frequency(tone(6.5, 32, 2), 32)
    assert got == 6.5, f"Two seconds put 6.5 Hz in its own bin, got {got!r}."


def test_the_steady_offset_is_ignored():
    got = peak_frequency(tone(3, 32, 1, offset=5.0), 32)
    assert got == 3.0, f"A constant offset lives in bin 0 and must be skipped, got {got!r}."


def test_the_mirror_half_is_ignored():
    samples = [cos(2 * pi * 28 * k / 32) for k in range(32)]
    got = peak_frequency(samples, 32)
    assert got == 4.0, f"A 28 Hz tone at 32 Hz looks like 4.0, got {got!r}."
