from circuits import counts

from add_integers import add


def total(x, y):
    got = counts(add(x, y), shots=64, seed=5)
    return {int(bits, 2): n for bits, n in got.items()}


def test_5_plus_6_is_11():
    got = total(5, 6)
    assert got == {11: 64}, f"`add(5, 6)` measures {got}, and should measure only 11."


def test_more_sums():
    for x, y in ((1, 2), (7, 8), (0, 9)):
        got = total(x, y)
        assert got == {x + y: 64}, f"`add({x}, {y})` measures {got}, and should measure only {x + y}."


def test_other_numbers():
    for x, y in ((15, 0), (3, 12), (8, 7), (0, 0), (10, 5), (4, 4)):
        got = total(x, y)
        assert got == {x + y: 64}, f"`add({x}, {y})` measures {got}."


def test_carry_out():
    for x, y in ((15, 1), (9, 9), (15, 15)):
        got = total(x, y)
        assert got == {x + y: 64}, f"`add({x}, {y})` measures {got}."
