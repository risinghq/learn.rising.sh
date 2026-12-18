from swap_accept import swap_accept


def test_the_colder_copy_with_the_higher_energy_always_swaps():
    got = swap_accept(1.0, 2.0, 5.0, 1.0, 0.999)
    assert got is True, f"Expected True, got {got}."


def test_a_hot_copy_with_higher_energy_swaps_only_by_chance():
    low = swap_accept(1.0, 2.0, 1.0, 5.0, 0.5)
    high = swap_accept(1.0, 2.0, 1.0, 5.0, 0.01)
    assert (low, high) == (False, True), f"Expected (False, True), got {(low, high)}."


def test_the_chance_matches_the_formula():
    # exp((1 - 0.5) * (1 - 3)) = exp(-1) = 0.368
    below = swap_accept(1.0, 2.0, 1.0, 3.0, 0.36)
    above = swap_accept(1.0, 2.0, 1.0, 3.0, 0.37)
    assert (below, above) == (True, False), f"Expected (True, False), got {(below, above)}."


def test_the_order_of_the_two_copies_does_not_matter():
    one = swap_accept(1.0, 2.0, 1.0, 3.0, 0.36)
    other = swap_accept(2.0, 1.0, 3.0, 1.0, 0.36)
    assert one == other, f"Swapping the arguments changed {one} to {other}."


def test_a_huge_energy_gap_does_not_overflow():
    got = swap_accept(0.1, 1.0, 1e6, 0.0, 0.5)
    assert got is True, f"Expected True, got {got}."
