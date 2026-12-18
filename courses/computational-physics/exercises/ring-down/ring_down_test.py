import math

from pytest import approx

from ring_down import ring_down


def exact(b, t):
    wd = math.sqrt(1 - b * b / 4)
    decay = math.exp(-b * t / 2)
    x = decay * (math.cos(wd * t) + b / (2 * wd) * math.sin(wd * t))
    v = -decay / wd * math.sin(wd * t)
    return 0.5 * (x * x + v * v)


def test_no_time_no_loss():
    got = ring_down(0.3, 0.0)
    assert got == approx(0.5), f"At t = 0 the energy is 0.5, got {got!r}."


def test_matches_the_exact_solution():
    for b, t in [(0.05, 40.0), (0.2, 10.0), (0.5, 7.5)]:
        got = ring_down(b, t)
        assert got == approx(exact(b, t), rel=1e-6), (
            f"With b = {b} and t = {t} the energy should be {exact(b, t):.8f}, got {got!r}."
        )


def test_energy_falls_by_about_e_to_minus_bt():
    got = ring_down(0.05, 40.0)
    assert got / 0.5 == approx(math.exp(-0.05 * 40.0), rel=0.1), (
        f"With b = 0.05 the energy after t = 40 should be about {0.5 * math.exp(-2.0):.4f}, got {got!r}."
    )


def test_never_gains_energy():
    last = ring_down(0.1, 0.0)
    for t in (5.0, 10.0, 15.0, 20.0):
        now = ring_down(0.1, t)
        assert now < last, f"The energy rose between steps: {last!r} then {now!r} at t = {t}."
        last = now
