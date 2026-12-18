from chain_energy import chain_energy


def test_all_aligned():
    got = chain_energy([1, 1, 1, 1], 1)
    assert got == -4, f"Expected -4, got {got}."


def test_alternating():
    got = chain_energy([1, -1, 1, -1], 1)
    assert got == 4, f"Expected 4, got {got}."


def test_two_domains_cancel():
    got = chain_energy([1, 1, -1, -1], 1)
    assert got == 0, f"Expected 0, got {got}."


def test_the_wrap_bond_counts():
    got = chain_energy([1, 1, 1, 1, -1], 1)
    assert got == -1, f"Expected -1, got {got}."


def test_the_coupling_scales_the_energy():
    got = chain_energy([1, 1, 1], 2)
    assert got == -6, f"Expected -6, got {got}."
