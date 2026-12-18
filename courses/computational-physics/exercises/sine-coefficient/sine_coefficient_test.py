from math import sin

from sine_coefficient import sine_coefficient


def ramp(t):
    return t


def square(t):
    return 1.0 if t > 0 else -1.0


def test_sawtooth_weights():
    for n, want in [(1, 2.0), (2, -1.0), (3, 0.6667), (4, -0.5)]:
        got = sine_coefficient(ramp, n)
        assert got == want, f"Ramp weight {n} is {want}, got {got!r}."


def test_square_wave_weights():
    for n, want in [(1, 1.2732), (2, 0.0), (3, 0.4244), (5, 0.2547)]:
        got = sine_coefficient(square, n)
        assert got == want, f"Square weight {n} is {want}, got {got!r}."


def test_a_sine_has_one_weight():
    def sine_two(t):
        return 3.0 * sin(2 * t)

    assert sine_coefficient(sine_two, 2) == 3.0, "3 sin(2t) has weight 3 at n = 2."
    assert sine_coefficient(sine_two, 3) == 0.0, "3 sin(2t) has weight 0 at n = 3."


def test_slices_change_the_count():
    got = sine_coefficient(ramp, 1, slices=4)
    assert got == 2.2214, f"With 4 slices the midpoint rule gives 2.2214, got {got!r}."
