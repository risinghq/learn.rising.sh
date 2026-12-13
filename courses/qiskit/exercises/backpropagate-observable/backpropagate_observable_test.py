from backpropagate_observable import backprop


def test_absorbs_four_layers():
    got = backprop(4)
    assert got[0] == 64 and got[1] == 8 and abs(got[2]) <= 1, (
        f"With absorbed_layers = 4, `backprop` returns {got}."
    )


def test_two_layers():
    got = backprop(2)
    assert got[0] == 16 and got[1] == 10 and abs(got[2]) <= 1, (
        f"With absorbed_layers = 2, `backprop` returns {got}."
    )
