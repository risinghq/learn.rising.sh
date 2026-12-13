from math import pi

from special_angle import cz_with_angle


def test_a_multiple_of_pi_over_2_shortens_the_decomposition():
    got = cz_with_angle(pi / 2)
    assert got < 24, f"With theta_zz = {pi / 2}, cz_with_angle returns {got}."


def test_another_special_angle():
    got = cz_with_angle(3 * pi / 2)
    assert got < 24, f"With theta_zz = {3 * pi / 2}, cz_with_angle returns {got}."
