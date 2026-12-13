from observable_labels import labels


def test_qubit_zero_is_the_last_character_of_the_label():
    terms, n = [("XYZ", [0, 1, 2], 2)], 4
    got = labels(terms, n)
    assert got == {"IZYX": 2.0}, f"With terms = {terms} and n = {n}, `labels` returns {got}."


def test_last_qubit():
    terms, n = [("Z", [4], 0.5)], 5
    got = labels(terms, n)
    assert got == {"ZIIII": 0.5}, f"With terms = {terms} and n = {n}, `labels` returns {got}."


def test_two_terms():
    terms, n = [("XZ", [3, 1], 1.5), ("Y", [0], -1.0)], 4
    got = labels(terms, n)
    assert got == {"XIZI": 1.5, "IIIY": -1.0}, (
        f"With terms = {terms} and n = {n}, `labels` returns {got}."
    )
