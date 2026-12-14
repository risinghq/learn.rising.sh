import numpy as np

from walk import walk


def test_the_shape():
    got = walk(10, 4, 0)
    assert got.shape == (4, 11), f"walk(10, 4, 0) has shape {got.shape!r}."


def test_every_walker_starts_at_zero():
    got = walk(10, 4, 0)
    assert (got[:, 0] == 0).all(), f"The first column of walk(10, 4, 0) is {got[:, 0]!r}."


def test_each_step_is_one_either_way():
    got = walk(50, 20, 1)
    steps = np.diff(got, axis=1)
    assert set(np.unique(steps)) == {-1, 1}, (
        f"The steps of walk(50, 20, 1) take the values {sorted(set(np.unique(steps)))!r}."
    )


def test_the_same_seed_repeats_the_walk():
    assert (walk(30, 5, 7) == walk(30, 5, 7)).all(), "The same seed gave two different walks."


def test_another_seed_gives_another_walk():
    assert not (walk(30, 5, 7) == walk(30, 5, 8)).all(), "Two seeds gave the same walk."


def test_steps_go_both_ways_about_equally():
    steps = np.diff(walk(100, 1000, 3), axis=1)
    share = (steps == 1).mean()
    assert 0.48 < share < 0.52, f"{share:.3f} of the steps are +1, not about one half."


def test_integer_positions():
    got = walk(5, 2, 0)
    assert np.issubdtype(got.dtype, np.integer), f"The positions have dtype {got.dtype}."
