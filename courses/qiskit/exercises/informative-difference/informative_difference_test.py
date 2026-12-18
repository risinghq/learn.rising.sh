from informative_difference import informative_difference


def check(ideal, noisy, want):
    got = informative_difference(ideal, noisy)
    shown = got if got is None else round(float(got), 6)
    assert shown == want, (
        f"For ideal {ideal} and noisy {noisy}, `informative_difference` returns {shown}."
    )


def test_zeros_do_not_dilute_the_mean():
    check([1, 0, -1, 0], [0.9, 0, -0.8, 0], 15.0)


def test_nearly_zero_counts_as_zero():
    check([1, 1e-12], [0.7, 0], 30.0)


def test_negative_values_count():
    check([-1, 1], [-0.5, 0.9], 30.0)


def test_nothing_to_see():
    check([0, 0], [0, 0], None)
