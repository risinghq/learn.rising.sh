from ising_chain import ising_chain


def test_two_steps_on_four_qubits():
    qc = ising_chain(4, 2, 0.1, 0.2)
    assert qc.count_ops().get("rx") == 8 and qc.count_ops().get("rzz") == 6, (
        f"With n = 4 and steps = 2, the chain has the gates {dict(qc.count_ops())}."
    )


def test_three_steps_on_six_qubits():
    qc = ising_chain(6, 3, 0.2, 0.4)
    got = (qc.count_ops().get("rx", 0), qc.count_ops().get("rzz", 0))
    assert got == (18, 15), f"With n = 6 and steps = 3, the (rx, rzz) counts are {got}."
