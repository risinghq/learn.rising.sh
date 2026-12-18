from stop_absorbing import best_cut

CUTS = [
    (0, -0.040, [0.062]),
    (4, -0.030, [0.0036] * 12),
    (8, -0.016, [0.00054] * 92),
    (10, -0.008, [0.0004] * 165),
]


def test_the_best_cut_moves_with_the_shots():
    for shots, expected in ((64, 0), (4096, 4), (65536, 10)):
        got = best_cut(CUTS, shots)
        assert got == expected, f"For {shots} shots, `best_cut` returns {got}."


def test_the_order_of_the_cuts_does_not_matter():
    got = best_cut(CUTS[::-1], 4096)
    assert got == 4, f"For the same cuts in reverse order and 4096 shots, `best_cut` returns {got}."


def test_groups_with_different_variances():
    cuts = [(1, 0.05, [0.5, 0.1]), (2, 0.0, [0.9, 0.9, 0.2])]
    for shots, expected in ((1000, 1), (4000, 2)):
        got = best_cut(cuts, shots)
        assert got == expected, f"For cuts = {cuts} and {shots} shots, `best_cut` returns {got}."
