from math import isclose

from shot_budget import seconds, total_shots


def check(precision, bases, level, expected):
    got = total_shots(precision, bases, level)
    assert got == expected, (
        f"For precision={precision}, bases={bases} and level={level}, `total_shots` returns {got}, not {expected}."
    )


def test_default_precision():
    for level, expected in ((0, 8192), (1, 12288), (2, 28672)):
        check(0.015625, 2, level, expected)


def test_variants_get_whole_shots():
    check(0.03, 1, 0, 1112)
    check(0.03, 1, 1, 2240)
    check(0.03, 3, 2, 11200)


def test_half_the_error_costs_four_times():
    check(0.25, 1, 0, 16)
    check(0.125, 1, 0, 64)


def test_seconds():
    got = seconds(8000)
    assert isclose(got, 2.0), f"For 8000 shots, `seconds` returns {got}."
    got = seconds(1000, rep_delay=1e-3)
    assert isclose(got, 1.0), f"For 1000 shots and rep_delay=0.001, `seconds` returns {got}."
