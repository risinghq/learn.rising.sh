from cheap_nlocal import cheap


def test_has_8_parameters():
    got = cheap.num_parameters
    assert got == 8, f"It now has {got} parameters. Aim for 8."


def test_has_only_3_two_qubit_gates():
    got = cheap.num_nonlocal_gates()
    assert got == 3, f"It now has {got} two-qubit gates. Aim for 3."


def test_still_ry_and_cz_on_four_qubits():
    ops = sorted(cheap.count_ops())
    assert cheap.num_qubits == 4 and ops == ["cz", "ry"], (
        f"`cheap` has {cheap.num_qubits} qubits and the gates {ops}."
    )
