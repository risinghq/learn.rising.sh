from pytest import approx

from mc_integrate import mc_integrate


def test_a_line_on_the_unit_interval():
    got = mc_integrate(lambda x: x, 0, 1, [0.1, 0.5, 0.9])
    assert got == approx(0.5), f"Expected 0.5, got {got}."


def test_the_interval_is_shifted_and_scaled():
    got = mc_integrate(lambda x: x, 2, 4, [0.25, 0.75])
    assert got == approx(6.0), f"Expected 6.0, got {got}."


def test_a_constant_gives_height_times_width():
    got = mc_integrate(lambda x: 3, 0, 5, [0.3])
    assert got == approx(15.0), f"Expected 15.0, got {got}."


def test_a_parabola():
    got = mc_integrate(lambda x: x * x, 0, 1, [0.2, 0.4])
    assert got == approx(0.1), f"Expected 0.1, got {got}."
