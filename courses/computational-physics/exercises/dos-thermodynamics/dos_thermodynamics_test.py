from math import exp, isclose

from dos_thermodynamics import dos_thermodynamics


def test_one_level_has_that_energy_and_no_fluctuation():
    u, c = dos_thermodynamics([3.0], [0.0], 1.0)
    assert (u, c) == (3.0, 0.0), f"Expected (3.0, 0.0), got {(u, c)}."


def test_two_levels_match_the_two_state_formulas():
    # g = 1 and 1, E = 0 and 1, kT = 1: p1 = e^-1 / (1 + e^-1)
    p = exp(-1) / (1 + exp(-1))
    u, c = dos_thermodynamics([0.0, 1.0], [0.0, 0.0], 1.0)
    assert isclose(u, p) and isclose(c, p * (1 - p)), f"Expected {(p, p * (1 - p))}, got {(u, c)}."


def test_degeneracy_shifts_weight_to_the_degenerate_level():
    # g = 1 and 3 at E = 0 and 1: p1 = 3e^-1 / (1 + 3e^-1)
    from math import log

    p = 3 * exp(-1) / (1 + 3 * exp(-1))
    u, _ = dos_thermodynamics([0.0, 1.0], [0.0, log(3)], 1.0)
    assert isclose(u, p), f"Expected U = {p}, got {u}."


def test_the_temperature_scales_the_heat_capacity():
    u, c = dos_thermodynamics([0.0, 1.0], [0.0, 0.0], 2.0)
    p = exp(-0.5) / (1 + exp(-0.5))
    assert isclose(c, p * (1 - p) / 4), f"Expected C = {p * (1 - p) / 4}, got {c}."


def test_a_huge_ln_g_does_not_overflow():
    u, c = dos_thermodynamics([0.0, 1.0], [800.0, 800.0], 1.0)
    p = exp(-1) / (1 + exp(-1))
    assert isclose(u, p) and isclose(c, p * (1 - p)), f"Expected {(p, p * (1 - p))}, got {(u, c)}."
