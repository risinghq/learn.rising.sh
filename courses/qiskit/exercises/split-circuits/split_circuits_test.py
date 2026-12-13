from split_circuits import split


def test_splits_twenty_circuits_into_five_groups():
    circuits = list(range(20))
    got = split(circuits)
    assert got == [list(range(i, i + 4)) for i in range(0, 20, 4)], (
        f"With circuits = {circuits}, split returns {got}."
    )


def test_eight():
    circuits = list(range(8))
    got = split(circuits)
    assert got == [[0, 1, 2, 3], [4, 5, 6, 7]], f"With circuits = {circuits}, split returns {got}."
