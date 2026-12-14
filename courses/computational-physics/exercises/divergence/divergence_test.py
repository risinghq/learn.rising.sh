from pytest import approx

from divergence import divergence_time


def test_a_large_difference():
    got = divergence_time(1e-3)
    assert got == approx(18.34, abs=0.1), f"With eps = 1e-3, divergence_time returns {got!r}."


def test_a_small_difference():
    got = divergence_time(1e-6)
    assert got == approx(24.56, abs=0.1), f"With eps = 1e-6, divergence_time returns {got!r}."


def test_a_tiny_difference():
    got = divergence_time(1e-9)
    assert got == approx(33.48, abs=0.1), f"With eps = 1e-9, divergence_time returns {got!r}."


def test_a_larger_limit_takes_longer():
    got = divergence_time(1e-6, limit=5.0)
    assert got == approx(26.79, abs=0.1), (
        f"With eps = 1e-6 and limit = 5, divergence_time returns {got!r}."
    )


def test_the_time_is_a_whole_number_of_steps():
    got = divergence_time(1e-3, dt=0.02)
    assert round(got / 0.02) * 0.02 == approx(got, abs=1e-9), (
        f"With dt = 0.02, divergence_time returns {got!r}, which is not a multiple of dt."
    )
