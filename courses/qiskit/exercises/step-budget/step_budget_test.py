from step_budget import best_steps

TROTTER_4 = [
    0.981,
    0.767,
    0.321,
    0.168,
    0.103,
    0.0691,
    0.0496,
    0.0374,
    0.0292,
    0.0234,
    0.0192,
    0.016,
    0.0136,
    0.0116,
    0.0101,
    0.00883,
    0.0078,
    0.00694,
    0.00621,
    0.00559,
    0.00506,
    0.0046,
    0.0042,
    0.00386,
    0.00355,
    0.00328,
    0.00303,
    0.00282,
    0.00262,
    0.00245,
]


def check(n, trotter, cz_error, expected, case):
    got = best_steps(n, trotter, cz_error)
    assert got == expected, f"For {case}, `best_steps` returns {got}; expected {expected}."


def test_median_fez_error():
    check(4, TROTTER_4, 0.0039, 6, "four spins at 0.39% per CZ")


def test_better_gates_allow_more_steps():
    check(4, TROTTER_4, 0.0005, 12, "four spins at 0.05% per CZ")


def test_perfect_gates_take_every_step():
    check(4, TROTTER_4, 0.0, 30, "perfect gates")


def test_exact_steps_need_one_step():
    check(6, [0.0] * 8, 0.0039, 1, "a Trotter error of zero")


def test_longer_chains_pay_per_bond():
    check(10, TROTTER_4, 0.0143, 3, "ten spins at 1.43% per CZ")
