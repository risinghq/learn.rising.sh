from max_steps import max_steps

DEPTHS = {
    2: [14, 15, 15, 15, 15, 15, 15, 15, 15, 15],
    6: [45, 58, 74, 90, 106, 122, 138, 154, 170, 186],
}


def fits(n, budget):
    return max([p for p, d in enumerate(DEPTHS[n], start=1) if d <= budget], default=0)


def test_budget_fits_as_many_steps_as_the_transpiled_depth_allows():
    got = max_steps(6, 150)
    assert got == fits(6, 150), f"With n = 6 and budget = 150, `max_steps` returns {got}. Expected {fits(6, 150)}."


def test_nothing_fits_returns_0():
    got = max_steps(1, 0)
    assert got == 0, f"With n = 1 and budget = 0, `max_steps` returns {got}. Not even one step fits."


def test_everything_fits():
    got = max_steps(1, 100000)
    assert got == 10, f"With n = 1 and budget = 100000, `max_steps` returns {got}."


def test_equal_depth_fits():
    budget = DEPTHS[2][0]
    got = max_steps(2, budget)
    assert got == fits(2, budget), f"With n = 2 and budget = {budget}, `max_steps` returns {got}."
