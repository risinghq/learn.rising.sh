from save_and_load import roundtrip


def test_recovers_the_type_and_the_counts():
    got = roundtrip(3)
    assert got[0] == "PrimitiveResult" and sum(got[1].values()) == 1024, (
        f"With seed = 3, `roundtrip` returns {got}."
    )


def test_another_seed():
    got = roundtrip(8)
    assert got[0] == "PrimitiveResult" and sum(got[1].values()) == 1024, (
        f"With seed = 8, `roundtrip` returns {got}."
    )
