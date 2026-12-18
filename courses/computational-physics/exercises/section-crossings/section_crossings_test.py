from section_crossings import section_crossings


def close(points, expected):
    assert len(points) == len(expected)
    for (y, py), (ey, epy) in zip(points, expected):
        assert abs(y - ey) < 1e-9 and abs(py - epy) < 1e-9


def test_a_crossing_is_placed_between_the_states():
    states = [(-1.0, 0.0, 1.0, 0.0), (3.0, 4.0, 1.0, -8.0)]
    close(section_crossings(states), [(1.0, -2.0)])


def test_the_fraction_comes_from_x_not_from_the_step_count():
    states = [(-3.0, 0.0, 1.0, 10.0), (1.0, 8.0, 1.0, 14.0)]
    close(section_crossings(states), [(6.0, 13.0)])


def test_a_state_on_the_surface_counts_as_arriving():
    states = [(-2.0, 1.0, 1.0, 5.0), (0.0, 3.0, 1.0, 9.0), (2.0, 5.0, 1.0, 9.0)]
    close(section_crossings(states), [(3.0, 9.0)])


def test_leaving_the_surface_downward_is_not_a_crossing():
    states = [(1.0, 0.0, -1.0, 0.0), (-1.0, 2.0, -1.0, 2.0)]
    assert section_crossings(states) == []


def test_several_crossings_come_in_time_order():
    states = [
        (-1.0, 0.0, 1.0, 0.0),
        (1.0, 2.0, 1.0, 2.0),
        (-1.0, 4.0, -1.0, 4.0),
        (1.0, 6.0, 1.0, 6.0),
    ]
    close(section_crossings(states), [(1.0, 1.0), (5.0, 5.0)])


def test_no_crossing_gives_an_empty_list():
    assert section_crossings([(-2.0, 0.0, 1.0, 0.0), (-1.0, 1.0, 1.0, 1.0)]) == []
    assert section_crossings([]) == []
