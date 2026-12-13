from qiskit_ibm_runtime.fake_provider import FakeFez

from best_t1 import best_t1


def test_picks_the_qubit_with_the_largest_t1():
    backend = FakeFez()
    qubit = best_t1(backend)
    got = (qubit, backend.qubit_properties(qubit).t1)
    assert got[0] == 2 and got[1] > 0, f"With backend = 'ibm_fez', best_t1 returns {got}."


def test_returns_an_index():
    got = best_t1(FakeFez())
    assert isinstance(got, int) and 0 <= got < 156, f"With backend = 'ibm_fez', best_t1 returns {got}."
