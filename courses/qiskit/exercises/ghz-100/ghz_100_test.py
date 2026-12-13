from ghz_100 import ghz_counts, prediction


def test_bet_is_the_number_of_distinct_strings():
    real = len(ghz_counts)
    assert prediction == real, (
        f"Your bet {prediction!r} does not match the strings that come out. "
        "Think about which values a GHZ qubit can have once you have measured another."
    )


def test_same_ghz():
    strings = sorted(ghz_counts)
    got = [(len(s), s.count("1")) for s in strings]
    assert got == [(100, 0), (100, 100)], (
        f"`ghz_counts` has {len(strings)} strings, with (bits, ones) = {got}; the circuit of the lesson changed."
    )
