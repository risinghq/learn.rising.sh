from datetime import date, timedelta

from remaining_in_window import remaining

TODAY = "2026-10-15"


def days_ago(days):
    return (date.fromisoformat(TODAY) - timedelta(days=days)).isoformat()


def test_uses_from_40_20_and_3_days_ago_the_first_is_out_of_the_window():
    uses = [[days_ago(40), 300], [days_ago(20), 250], [days_ago(3), 100]]
    got = remaining(uses, TODAY)
    assert got == 250, f"With the uses {uses} and today = {TODAY!r}, `remaining` returns {got}."


def test_window_edges():
    uses = [[days_ago(27), 100], [days_ago(28), 200]]
    got = remaining(uses, TODAY)
    assert got == 500, f"With the uses {uses} and today = {TODAY!r}, `remaining` returns {got}."


def test_other_cap():
    uses = [[days_ago(2), 50], [days_ago(60), 400]]
    cap = 1200
    got = remaining(uses, TODAY, cap)
    assert got == 1150, (
        f"With the uses {uses}, today = {TODAY!r} and cap = {cap}, `remaining` returns {got}."
    )
