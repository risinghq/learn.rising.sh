from pytest import approx

from period import period


def test_small_amplitude_is_almost_2_pi():
    got = period(0.1)
    assert got == approx(6.2871, abs=0.01), f"With theta0 = 0.1, period returns {got!r}."


def test_one_radian_is_slower_than_2_pi():
    got = period(1.0)
    assert got == approx(6.7000, abs=0.01), f"With theta0 = 1.0, period returns {got!r}."


def test_large_amplitude():
    got = period(2.0)
    assert got == approx(8.3498, abs=0.01), f"With theta0 = 2.0, period returns {got!r}."


def test_near_the_top():
    got = period(3.0)
    assert got == approx(16.1555, abs=0.01), f"With theta0 = 3.0, period returns {got!r}."


def test_coarse_step():
    got = period(1.0, dt=0.01)
    assert got == approx(6.7000, abs=0.05), (
        f"With theta0 = 1.0 and dt = 0.01, period returns {got!r}."
    )
