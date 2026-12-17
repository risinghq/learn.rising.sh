import math

from pytest import approx

from adaptive_simpson import adaptive_simpson


def counted(f):
    calls = []

    def g(x):
        calls.append(x)
        return f(x)

    return g, calls


def test_a_cubic_is_exact_in_five_calls():
    f, calls = counted(lambda x: x**3)
    got = adaptive_simpson(f, 0.0, 2.0, 1e-3)
    assert got == approx(4.0), f"The area under x^3 from 0 to 2 is 4. adaptive_simpson returns {got}."
    assert len(calls) == 5, (
        f"Simpson's rule is exact for a cubic, so the first check passes: three points, then two "
        f"midpoints. adaptive_simpson called f {len(calls)} times."
    )


def test_square_root_within_the_tolerance():
    f, calls = counted(math.sqrt)
    got = adaptive_simpson(f, 0.0, 1.0, 1e-6)
    assert abs(got - 2 / 3) <= 1e-6, f"The area under sqrt(x) from 0 to 1 is 2/3. adaptive_simpson returns {got}."
    assert len(calls) <= 150, (
        f"Splitting only where the check fails and reusing values takes about 105 calls. "
        f"adaptive_simpson called f {len(calls)} times."
    )


def test_each_point_is_evaluated_once():
    f, calls = counted(math.sqrt)
    adaptive_simpson(f, 0.0, 1.0, 1e-8)
    repeated = len(calls) - len(set(calls))
    assert repeated == 0, f"Pass the known values down instead of calling f again. {repeated} calls repeat a point."


def test_sine_to_ten_digits():
    got = adaptive_simpson(math.sin, 0.0, math.pi, 1e-10)
    assert got == approx(2.0, abs=1e-10), f"The area under sin from 0 to pi is 2. adaptive_simpson returns {got}."


def test_a_reversed_interval_is_negative():
    got = adaptive_simpson(lambda x: x * x, 3.0, 0.0, 1e-8)
    assert got == approx(-9.0), f"Going from 3 down to 0 flips the sign: -9. adaptive_simpson returns {got}."


def test_the_correction_makes_a_quartic_exact():
    got = adaptive_simpson(lambda x: x**4, 0.0, 1.0, 1.0)
    assert got == approx(0.2, abs=1e-12), (
        f"The halves alone are off for x^4, but adding d / 15 makes the answer exact up to degree 5. "
        f"The area from 0 to 1 is 0.2. adaptive_simpson returns {got}."
    )
