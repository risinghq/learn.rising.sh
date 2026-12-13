from observable_summary import observable_summary


def test_observable_of_100_qubits_with_one_term():
    terms = [("XYZ", [0, 1, 2], 2)]
    got = observable_summary(terms)
    assert got == (100, 1), f"With terms = {terms}, `observable_summary` returns {got}."


def test_two_terms():
    terms = [("XYZ", [0, 1, 2], 2), ("Z", [99], 0.5)]
    got = observable_summary(terms)
    assert got == (100, 2), f"With terms = {terms}, `observable_summary` returns {got}."


def test_same_pauli_on_two_qubits():
    terms = [("Z", [0], 1), ("Z", [1], 1)]
    got = observable_summary(terms)
    assert got == (100, 2), f"With terms = {terms}, `observable_summary` returns {got}."
