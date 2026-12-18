from value_with_error import value_with_error


def check(samples, label, expected):
    got = value_with_error(samples)
    assert got == expected, f"For {label}, `value_with_error` returns {got!r}."


def test_the_decimals_follow_the_error():
    check([1.0] * 800 + [0.0] * 224, "800 shots of 1.0 and 224 of 0.0", "0.781 ± 0.013")


def test_more_shots_give_one_more_decimal():
    check([1.0] * 80000 + [0.0] * 22400, "80000 shots of 1.0 and 22400 of 0.0", "0.7812 ± 0.0013")


def test_few_shots():
    check([1.0, 0.5, 0.5, 0.0, 1.0, -0.5, 1.0, 0.5], "8 shots", "0.50 ± 0.19")
