from suggest_techniques import suggest


def test_95_85_and_50_percent():
    for diff, expected in [(95, []), (85, ["PEA"]), (50, ["PEA", "ZNE"])]:
        got = suggest(diff)
        assert got == expected, f"With diff = {diff} it returns {got}."


def test_the_limits_are_strict():
    for diff in (90, 80):
        got = suggest(diff)
        assert got == (["PEA"] if diff == 80 else []), f"With diff = {diff} it returns {got}."


def test_other_values():
    for diff in (0, 79.9, 89.9, 100):
        got = suggest(diff)
        assert got == (["PEA", "ZNE"] if diff < 80 else ["PEA"] if diff < 90 else []), (
            f"With diff = {diff} it returns {got}."
        )
