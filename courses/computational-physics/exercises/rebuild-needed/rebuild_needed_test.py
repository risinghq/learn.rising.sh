import numpy as np

from rebuild_needed import rebuild_needed


def base():
    return np.array([[1.0, 1.0, 1.0], [4.0, 4.0, 4.0], [7.0, 2.0, 5.0]])


def test_nothing_moved():
    pos = base()
    got = rebuild_needed(pos.copy(), pos, 10.0, 0.5)
    assert not got, f"Expected False, got {got}."


def test_a_large_move_needs_a_rebuild():
    pos = base()
    now = pos.copy()
    now[1, 0] += 0.3
    assert rebuild_needed(now, pos, 10.0, 0.5), "A move of 0.3 beats skin/2 = 0.25."


def test_a_small_move_does_not():
    pos = base()
    now = pos.copy()
    now[1, 0] += 0.2
    assert not rebuild_needed(now, pos, 10.0, 0.5), "A move of 0.2 is below 0.25."


def test_the_move_has_a_length():
    pos = base()
    now = pos.copy()
    now[0] += 0.2
    assert rebuild_needed(now, pos, 10.0, 0.5), "Length 0.346 beats 0.25."


def test_one_atom_is_enough():
    pos = base()
    now = pos.copy()
    now[2, 1] -= 0.4
    assert rebuild_needed(now, pos, 10.0, 0.5), "One atom moved 0.4."


def test_small_moves_do_not_add_up():
    pos = base()
    now = pos + 0.1
    assert not rebuild_needed(now, pos, 10.0, 0.5), "Each atom moved 0.17."


def test_crossing_the_wall_is_a_small_move():
    built = np.array([[0.1, 5.0, 5.0], [5.0, 5.0, 5.0]])
    now = np.array([[9.9, 5.0, 5.0], [5.0, 5.0, 5.0]])
    assert not rebuild_needed(now, built, 10.0, 0.5), "The true move is 0.2."
