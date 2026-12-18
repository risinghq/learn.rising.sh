import numpy as np

from spans import spans


def test_straight_column_spans():
    g = np.zeros((4, 3), dtype=bool)
    g[:, 1] = True
    assert spans(g) is True, "A full column joins top and bottom."


def test_empty_grid_does_not_span():
    assert spans(np.zeros((4, 4), dtype=bool)) is False, "Nothing is occupied."


def test_gap_breaks_the_path():
    g = np.zeros((4, 3), dtype=bool)
    g[:, 1] = True
    g[2, 1] = False
    assert spans(g) is False, "One empty site cuts the column."


def test_diagonal_neighbours_do_not_connect():
    g = np.eye(4, dtype=bool)
    assert spans(g) is False, "Only edge neighbours connect."


def test_path_can_turn_and_climb_back():
    g = np.array(
        [
            [1, 0, 1],
            [1, 0, 1],
            [1, 1, 1],
            [0, 0, 1],
        ],
        dtype=bool,
    )
    assert spans(g) is True, "The cluster reaches the bottom through a U-shape."


def test_two_clusters_do_not_add_up():
    g = np.array(
        [
            [1, 0, 0],
            [1, 0, 0],
            [0, 0, 1],
            [0, 0, 1],
        ],
        dtype=bool,
    )
    assert spans(g) is False, "One cluster touches the top, another the bottom."


def test_path_must_start_in_the_top_row():
    g = np.zeros((4, 3), dtype=bool)
    g[1:, 1] = True
    assert spans(g) is False, "A column that starts in row 1 never touches the top."


def test_one_row_spans_when_any_site_is_occupied():
    assert spans(np.array([[False, True]])) is True, "Top row and bottom row are the same row."


def test_grid_is_not_changed():
    g = np.zeros((3, 3), dtype=bool)
    g[:, 0] = True
    before = g.copy()
    spans(g)
    assert np.array_equal(g, before), "Do not write into the grid."


def test_path_that_steps_left():
    g = np.array(
        [
            [0, 0, 1],
            [0, 1, 1],
            [0, 1, 0],
            [0, 1, 0],
        ],
        dtype=bool,
    )
    assert spans(g) is True, "The path goes down, left, then down again."


def test_path_that_steps_up():
    g = np.array(
        [
            [1, 0, 0, 0, 0],
            [1, 0, 1, 1, 1],
            [1, 0, 1, 0, 1],
            [1, 1, 1, 0, 1],
            [0, 0, 0, 0, 1],
        ],
        dtype=bool,
    )
    assert spans(g) is True, "The only route to the bottom climbs column 2 on the way."


def test_any_top_site_may_start_the_path():
    g = np.array(
        [
            [1, 0, 1],
            [0, 0, 1],
            [0, 0, 1],
        ],
        dtype=bool,
    )
    assert spans(g) is True, "The first occupied top site is a dead end, the second is not."
