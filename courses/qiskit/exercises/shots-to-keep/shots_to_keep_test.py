from shots_to_keep import shots_to_submit


def check(useful, readout_error, n_qubits, want):
    got = shots_to_submit(useful, readout_error, n_qubits)
    assert got == want, (
        f"For {useful} useful shots, readout error {readout_error} and {n_qubits} qubits, "
        f"`shots_to_submit` returns {got}."
    )


def test_no_readout_error_keeps_every_shot():
    check(4000, 0.0, 20, 4000)


def test_four_qubits():
    check(4000, 0.03, 4, 5085)


def test_cost_grows_with_the_qubits():
    check(4000, 0.03, 20, 13271)


def test_coin_flip_readout():
    check(10, 0.5, 3, 80)
