import math

from tv_distance import tv_distance


def test_equal_distributions_or_no_shared_bitstrings():
    for a, b, expected in [
        ({"00": 5, "11": 5}, {"00": 5, "11": 5}, 0),
        ({"00": 10}, {"11": 10}, 1),
    ]:
        got = tv_distance(a, b)
        assert abs(got - expected) < 1e-9, f"With a = {a} and b = {b} it returns {got}."


def test_counts_of_4_and_2_shots_with_the_same_proportion():
    got = tv_distance({"00": 2, "11": 2}, {"00": 1, "11": 1})
    assert abs(got) < 1e-9, (
        f"With a = {{'00': 2, '11': 2}} and b = {{'00': 1, '11': 1}} it returns {got}."
    )


def test_three_to_one():
    got = tv_distance({"00": 3, "11": 1}, {"00": 1, "11": 1})
    assert abs(got - 0.25) < 1e-9, (
        f"With a = {{'00': 3, '11': 1}} and b = {{'00': 1, '11': 1}} it returns {got}."
    )


def test_bitstrings_missing_from_one_count():
    a, b = {"00": 6, "11": 2, "01": 2}, {"00": 5, "10": 5}
    got = tv_distance(a, b)
    assert abs(got - 0.5) < 1e-9, f"With a = {a} and b = {b} it returns {got}."


def test_is_symmetric():
    a, b = {"00": 7, "01": 1}, {"01": 3, "11": 1}
    ab, ba = tv_distance(a, b), tv_distance(b, a)
    assert math.isclose(ab, ba, abs_tol=1e-9), (
        f"With a = {a} and b = {b} it returns {ab}, and with a and b swapped it returns {ba}."
    )
