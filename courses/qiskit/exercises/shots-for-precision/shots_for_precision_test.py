import math

from shots_for_precision import shots_for_precision


def std(v, shots):
    return math.sqrt(1 - v**2) / math.sqrt(shots)


def test_worst_case_value_decides():
    got = shots_for_precision([0.9, 0.0], 0.1)
    assert got == 100, (
        f"With values [0.9, 0.0] and precision 0.1, `shots_for_precision` returns {got!r}."
    )


def test_every_value_meets_the_precision():
    values, precision = [0.973, 0.014, -0.5], 0.015625
    got = shots_for_precision(values, precision)
    worst = max(std(v, got) for v in values)
    assert worst <= precision, (
        f"With {got} shots the largest error is {worst:.5f}, above {precision}."
    )


def test_fewest_shots():
    values, precision = [0.3, 0.7], 0.02
    got = shots_for_precision(values, precision)
    fewer = max(std(v, got - 1) for v in values)
    assert fewer > precision, (
        f"`shots_for_precision` returns {got!r}, but {got - 1} shots already reach {fewer:.5f}."
    )


def test_rounds_up():
    got = shots_for_precision([0.5], 0.03)
    assert got == 834, (
        f"With values [0.5] and precision 0.03, `shots_for_precision` returns {got!r}."
    )


def test_at_least_one_shot():
    got = shots_for_precision([1.0, -1.0], 0.01)
    assert got == 1, (
        f"With values [1.0, -1.0] and precision 0.01, `shots_for_precision` returns {got!r}."
    )
