from decode_samples import decode, decoded, expected


def test_0x1_decodes_as_01():
    got = decode(["0x1"], 2)
    assert got == {"01": 1}, f"With samples = ['0x1'] and n_bits = 2 it returns {got}."


def test_counts_match_get_counts():
    got, want = dict(decoded), dict(expected)
    assert got == want, f"`decoded` is {dict(sorted(got.items()))}."


def test_wider_registers():
    got = decode(["0x0", "0x5", "0x5"], 4)
    assert got == {"0000": 1, "0101": 2}, (
        f"With samples = ['0x0', '0x5', '0x5'] and n_bits = 4 it returns {got}."
    )
