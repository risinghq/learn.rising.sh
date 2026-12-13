from qiskit_ibm_runtime.fake_provider import FakeFez

from bell_usage import estimate_bell


def usage(shots):
    return estimate_bell(FakeFez(), shots)


def test_bell_with_4096_shots_uses_4_seconds():
    got = usage(4096)
    assert got == 4, f"With shots = 4096, estimate_bell returns {got}."


def test_more_shots_cost_more():
    got = usage(8192)
    assert got > 4, f"With shots = 8192, estimate_bell returns {got}."
