from circuits import counts

from coins_or_bell import bell, coins, entangled, in_x_basis


def test_bell_pair_agrees_in_x():
    got = sorted(counts(in_x_basis(bell)))
    assert got == ["00", "11"], f"The Bell pair in the X basis gives {got}. Only 00 and 11 should appear."


def test_coins_spread_in_x():
    got = sorted(counts(in_x_basis(coins)))
    assert got == ["00", "01", "10", "11"], (
        f"The rigged coins in the X basis give {got}. All four strings should appear."
    )


def test_measures_two_bits_on_a_copy():
    circuit = in_x_basis(coins)
    assert circuit.num_clbits == 2, f"The circuit has {circuit.num_clbits} classical bits, not 2."
    assert coins.num_clbits == 0, "in_x_basis changed the circuit it was given."


def test_tells_the_pairs_apart():
    got = [entangled(bell), entangled(coins)]
    assert got == [True, False], f"entangled gives {got} for the Bell pair and the coins, not [True, False]."
