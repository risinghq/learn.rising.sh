from qiskit_ibm_runtime.fake_provider import FakeFez

from measurement_ratio import properties


def test_fakefez_is_a_156_qubit_heron():
    got = properties(FakeFez())
    assert got["qubits"] == 156 and got["family"] == "Heron" and got["ratio"] > 10, (
        f"With backend = 'ibm_fez', properties returns {got}."
    )


def test_measurement_is_slower():
    got = properties(FakeFez())
    assert got["ratio"] > 10, f"With backend = 'ibm_fez', properties returns {got}."
