import math

from flip_time import flip_time


def test_returns_the_time_of_the_first_angle_past_pi():
    assert flip_time([0.0, 1.0, 2.0, 3.0], [0.5, 2.0, 3.5, 4.0]) == 2.0


def test_a_flip_to_the_left_counts():
    assert flip_time([0.0, 1.0, 2.0], [0.0, -2.0, -3.5]) == 2.0


def test_never_flipping_gives_none():
    assert flip_time([0.0, 1.0, 2.0], [0.1, 3.0, -3.0]) is None


def test_exactly_pi_has_not_flipped():
    assert flip_time([0.0, 1.0, 2.0], [math.pi, math.pi, 4.0]) == 2.0


def test_the_first_flip_wins_over_a_later_one():
    assert flip_time([0.0, 1.0, 2.0, 3.0], [0.0, 3.5, 4.0, 5.0]) == 1.0


def test_an_empty_record_gives_none():
    assert flip_time([], []) is None


def test_a_flip_in_the_first_sample_is_found():
    assert flip_time([0.5, 1.0], [3.2, 0.0]) == 0.5
