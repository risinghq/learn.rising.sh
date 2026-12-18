from count_walks import count_walks


def test_empty_walk_counts_once():
    assert count_walks(0) == 1, "The walk with no steps is one walk."


def test_first_step_has_four_choices():
    assert count_walks(1) == 4, "Up, down, left, right."


def test_two_steps_cannot_go_back():
    assert count_walks(2) == 12, "4 first steps times 3 that do not return."


def test_three_steps():
    assert count_walks(3) == 36, "Every 3-step walk avoids itself except none: 4 * 3 * 3."


def test_four_steps_exclude_the_square():
    assert count_walks(4) == 100, "4 * 3 * 3 * 3 = 108 minus the 8 walks that close a square."


def test_five_steps():
    assert count_walks(5) == 284, "Known count of 5-step self-avoiding walks."


def test_seven_steps():
    assert count_walks(7) == 2172, "Known count of 7-step self-avoiding walks."
