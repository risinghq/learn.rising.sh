import numpy as np
from qiskit.quantum_info import Statevector

from prepare_index import prepare


def prepared(k, n):
    qc = prepare(k, n)
    assert qc.num_qubits == n, f"With k = {k} and n = {n}, the circuit has {qc.num_qubits} qubits."
    return qc


def amplitude_at(k, n):
    return Statevector(prepared(k, n)).data


def test_prepare_5_4_puts_the_amplitude_at_index_5():
    vector = amplitude_at(5, 4)
    assert np.isclose(abs(vector[5]), 1), f"With k = 5 and n = 4 the amplitude is at index {int(np.argmax(abs(vector)))}."


def test_all_16_values_of_k_with_n_4():
    for k in range(16):
        vector = amplitude_at(k, 4)
        assert np.isclose(abs(vector[k]), 1), f"With k = {k} the amplitude is not at index {k}."


def test_other_sizes():
    for n in (1, 3, 6):
        for k in range(2**n):
            vector = amplitude_at(k, n)
            assert np.isclose(abs(vector[k]), 1), (
                f"With k = {k} and n = {n}, the amplitude is at index {int(np.argmax(abs(vector)))}."
            )


def test_no_measurements_and_no_phase():
    for k, n in ((6, 3), (37, 6)):
        qc = prepared(k, n)
        assert qc.num_clbits == 0, f"With k = {k} and n = {n}, the circuit has {qc.num_clbits} classical bits."
        amplitude = Statevector(qc).data[k]
        assert np.isclose(amplitude, 1), f"With k = {k} and n = {n}, the amplitude at index {k} is {np.round(amplitude, 3)}."
