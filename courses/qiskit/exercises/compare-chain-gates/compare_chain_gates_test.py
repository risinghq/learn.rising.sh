from compare_chain_gates import gate_counts


def test_five_qubits_use_24_cz_or_12_rzz():
    got = gate_counts(5, 3)
    assert got == (24, 0, 0, 12), f"With n = 5 and steps = 3, gate_counts returns {got}."


def test_four_qubits():
    got = gate_counts(4, 2)
    assert got == (12, 0, 0, 6), f"With n = 4 and steps = 2, gate_counts returns {got}."
