from choose_mode import choose_mode


def test_one_job_runs_as_a_job():
    args = (1, True, False, 5, "paid")
    got = choose_mode(*args)
    assert got == ("job", False), f"With arguments {args}, `choose_mode` returns {got}."


def test_modes_table():
    cases = [
        ((6, True, False, 3, "paid"), ("batch", False)),
        ((30, True, False, 0.2, "paid"), ("batch", True)),
        ((40, False, True, 2, "paid"), ("session", False)),
        ((8, False, False, 2, "paid"), ("session", False)),
        ((40, False, True, 2, "open"), ("job", False)),
    ]
    for args, expected in cases:
        got = choose_mode(*args)
        assert got == expected, f"With arguments {args}, `choose_mode` returns {got}; expected {expected}."
