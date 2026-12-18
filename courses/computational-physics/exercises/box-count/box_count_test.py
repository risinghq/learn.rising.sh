from box_count import box_count


def test_one_point_fills_one_box():
    assert box_count([(0.3, 0.7)], 1.0) == 1


def test_points_in_the_same_box_count_once():
    assert box_count([(0.1, 0.1), (0.2, 0.9), (0.99, 0.5)], 1.0) == 1


def test_points_in_different_boxes_count_separately():
    assert box_count([(0.5, 0.5), (1.5, 0.5), (0.5, 1.5)], 1.0) == 3


def test_the_y_coordinate_matters():
    assert box_count([(0.5, 0.5), (0.5, 2.5)], 1.0) == 2


def test_the_x_coordinate_matters():
    assert box_count([(0.5, 0.5), (2.5, 0.5)], 1.0) == 2


def test_negative_coordinates_do_not_share_a_box_with_positive_ones():
    assert box_count([(-0.5, 0.5), (0.5, 0.5)], 1.0) == 2
    assert box_count([(0.5, -0.5), (0.5, 0.5)], 1.0) == 2


def test_a_smaller_box_splits_a_larger_one():
    points = [(0.1, 0.1), (0.4, 0.4)]
    assert box_count(points, 1.0) == 1
    assert box_count(points, 0.25) == 2


def test_a_point_on_a_box_edge_belongs_to_the_box_above_it():
    assert box_count([(0.99, 0.5), (1.0, 0.5)], 1.0) == 2


def test_no_points_fill_no_boxes():
    assert box_count([], 0.5) == 0
