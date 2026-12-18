from critical_path import critical_path

LINE = [
    ("sx", (0,), 0, 6),
    ("cz", (0, 1), 6, 21),
    ("cz", (1, 2), 27, 21),
    ("measure", (2,), 48, 390),
]


def check(records, expected, what):
    got = critical_path(records)
    assert got == expected, f"For {what}, `critical_path` returns {got}."


def test_a_line_is_its_own_path():
    check(LINE, LINE, "a line of gates with no waits")


def test_an_early_gate_on_another_qubit_is_not_on_the_path():
    other = [("sx", (3,), 0, 6), ("x", (3,), 6, 6), ("measure", (3,), 12, 390)]
    check(other + LINE, LINE, "a line next to an independent qubit")


def test_gates_that_end_together_need_a_common_qubit():
    other = [("cz", (3, 4), 6, 21)]
    check(other + LINE, LINE, "a line next to a gate that ends at the same time")


def test_waits_are_not_work():
    waits = [("delay", (4,), 0, 438), ("barrier", (0, 1, 2), 48, 0), ("delay", (2,), 0, 27)]
    check(waits + LINE, LINE, "a line with a delay and a barrier")


def test_the_latest_end_is_not_the_latest_start():
    records = [("x", (0,), 0, 6), ("measure", (0,), 6, 400), ("measure", (1,), 50, 300)]
    check(records, records[:2], "a late, short measurement")


def test_the_records_can_come_in_any_order():
    check(LINE[::-1], LINE, "a line with its records reversed")


def test_the_path_stops_at_a_gap():
    records = [("x", (0,), 0, 6), ("sx", (0,), 10, 6), ("measure", (0,), 16, 390)]
    check(records, records[1:], "a path with a gap")
