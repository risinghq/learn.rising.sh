from finish_in_nanoseconds import ends_and_total


def test_adds_start_and_duration():
    records = [
        {"start": 10, "duration": 4},
        {"start": 20, "duration": 7},
    ]
    got = ends_and_total(records, 2e-9)
    assert got == ([14, 27], 34.0), f"With records = {records}, `ends_and_total` returns {got}."


def test_nonzero_origin():
    records = [{"start": 100, "duration": 3}, {"start": 130, "duration": 5}]
    got = ends_and_total(records, 0.5e-9)
    assert got == ([103, 135], 17.5), f"With records = {records}, `ends_and_total` returns {got}."
