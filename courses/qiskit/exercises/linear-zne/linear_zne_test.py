import numpy as np

from linear_zne import factors, linear_zne, prediction, values


def test_linear_zne_is_the_value_of_the_line_at_factor_0():
    expected = float(np.polyfit(factors, values, 1)[1])
    assert abs(linear_zne - expected) < 1e-9, (
        f"`linear_zne` is {linear_zne:.4f}, with values = {np.round(values, 4).tolist()}."
    )


def test_bet_matches_what_the_line_gives():
    z = linear_zne
    real = "reaches 1" if abs(z - 1) < 1e-3 else ("overshoots" if z > 1 else "falls short")
    assert prediction == real, f"You bet {prediction!r}, but `linear_zne` is {z:.4f}."


def test_measurements_are_the_ghz_ones():
    assert factors == [1, 3, 5], f"`factors` is {factors}."
    rounded = [round(v, 2) for v in values]
    assert rounded == [0.94, 0.83, 0.74], f"With `factors` = [1, 3, 5], `values` is {rounded}."
