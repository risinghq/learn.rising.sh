import numpy as np

from circuits import counts, state

from ghz import ghz


def only_extremes(n):
    got = sorted(counts(ghz(n)))
    assert got == ["0" * n, "1" * n], f"With n = {n} the outcomes are {got}. Only {'0' * n} and {'1' * n} should appear."


def test_circuit_has_n_qubits_and_measures_them():
    for n in (2, 5):
        qc = ghz(n)
        assert qc.num_qubits == n, f"With n = {n} the circuit has {qc.num_qubits} qubits."
        assert qc.num_clbits == n, f"With n = {n} the circuit measures {qc.num_clbits} qubits: it needs `measure_all()`."


def test_n_is_2_3_and_4():
    for n in (2, 3, 4):
        only_extremes(n)


def test_larger_sizes():
    for n in (5, 7):
        got = sorted(counts(ghz(n)))
        assert got == ["0" * n, "1" * n], f"With n = {n} the outcomes are {got}."


def test_state_is_ghz():
    ghz5 = np.zeros(2**5)
    ghz5[0] = ghz5[-1] = 1 / np.sqrt(2)
    probs = {str(k): round(float(v), 2) for k, v in state(ghz(5)).probabilities_dict().items() if round(float(v), 2)}
    assert state(ghz(5)).equiv(ghz5), f"With n = 5, before measuring, the probabilities are {probs}."
