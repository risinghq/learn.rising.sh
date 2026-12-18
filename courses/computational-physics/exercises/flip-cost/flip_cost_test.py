from flip_cost import flip_cost


def test_a_spin_in_an_aligned_row_costs_energy():
    got = flip_cost([1, 1, 1, 1], 0, 1)
    assert got == 4, f"Expected 4, got {got}."


def test_a_lone_wrong_spin_gains_energy():
    got = flip_cost([1, -1, 1, -1], 1, 1)
    assert got == -4, f"Expected -4, got {got}."


def test_the_last_spin_wraps_to_the_first():
    got = flip_cost([1, 1, 1, -1], 3, 1)
    assert got == -4, f"Expected -4, got {got}."


def test_the_coupling_scales_the_cost():
    got = flip_cost([1, 1, 1, 1], 2, 0.5)
    assert got == 2, f"Expected 2, got {got}."


def test_a_domain_wall_costs_nothing_to_move():
    got = flip_cost([1, 1, -1, -1], 1, 1)
    assert got == 0, f"Expected 0, got {got}."
