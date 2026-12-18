from shots_for_budget import shots_for_budget


def check(budget, circuits, run, expected):
    got = shots_for_budget(budget, circuits, run)
    assert got == expected, (
        f"With {budget} s, {circuits} circuits and runs of {run} s, "
        f"`shots_for_budget` returns {got} and not {expected}."
    )


def test_one_circuit():
    check(10, 1, 253e-6, 31620)


def test_the_circuits_share_the_budget():
    check(10, 20, 253e-6, 1581)


def test_less_than_the_overhead():
    check(1, 1, 253e-6, 0)
