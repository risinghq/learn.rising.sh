import math

from more_cx_noise import bell, measure, more_fraction, noise_model, p_cx, wrong_fraction


def remeasured(p):
    return wrong_fraction(measure(bell, noise_model(p, 0.02)))


def test_between_12_and_50_percent_of_the_shots_are_wrong():
    assert 0.12 < more_fraction < 0.5, f"With `p_cx` = {p_cx}, {more_fraction:.1%} of the shots are wrong."


def test_fraction_comes_from_p_cx():
    measured = remeasured(p_cx)
    assert math.isclose(more_fraction, measured, abs_tol=1e-9), (
        f"With `p_cx` = {p_cx}, `more_fraction` is {more_fraction}, which does not come from measuring with that `p_cx`."
    )


def test_p_cx_is_the_probability_of_a_single_gate():
    assert 0 < p_cx <= 0.5, f"`p_cx` is {p_cx}: a real CX does not err that much."
