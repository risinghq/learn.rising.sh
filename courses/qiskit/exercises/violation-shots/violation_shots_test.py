from violation_shots import violation_shots


def check(correlators, sigmas, expected):
    got = violation_shots(correlators, sigmas)
    assert got == expected, (
        f"For correlators={correlators} and sigmas={sigmas}, `violation_shots` returns {got}, not {expected}."
    )


def test_readme_example():
    check([0.62, -0.62, 0.62, 0.62], 5, 1072)


def test_the_sign_of_s_does_not_matter():
    check([-0.62, 0.62, -0.62, -0.62], 5, 1072)


def test_each_basis_is_rounded_up():
    check([0.8, -0.5, 0.6, 0.7], 4, 404)
    check([0.55, -0.55, 0.55, 0.55], 3, 2512)


def test_no_violation():
    check([0.5, -0.5, 0.5, 0.5], 3, None)
    check([0.7, 0.7, 0.7, 0.7], 3, None)
