from free_minutes import free_minutes

USES = [(0, 3), (10, 2), (30, 1)]


def test_the_rolling_28_day_window():
    for today, expected in [(5, 7), (27, 5), (28, 8), (31, 7), (38, 9), (60, 10)]:
        got = free_minutes(USES, today)
        assert abs(got - expected) < 1e-9, (
            f"With today = {today} it returns {got}. Check the edges of the window."
        )


def test_other_cap():
    got = free_minutes(USES, 11, cap=20)
    assert abs(got - 15) < 1e-9, f"With cap = 20 and today = 11 it returns {got}."


def test_future_uses_do_not_count():
    got = free_minutes([(2, 1), (40, 6)], 10)
    assert abs(got - 9) < 1e-9, f"With a use on day 40 and today = 10 it returns {got}."
