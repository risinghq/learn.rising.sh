import numpy as np
from qiskit.quantum_info import Statevector

from prepare_index_fix import prepare


def amplitude_at(k, n):
    qc = prepare(k, n)
    assert qc.num_qubits == n, f"With k = {k} and n = {n}, the circuit has {qc.num_qubits} qubits."
    return Statevector(qc).data


def test_prepare_5_4_puts_the_amplitude_at_index_5():
    vector = amplitude_at(5, 4)
    assert np.isclose(abs(vector[5]), 1), f"With k = 5 and n = 4 the amplitude is at index {int(np.argmax(abs(vector)))}."


def test_prepare_1_3_puts_the_amplitude_at_index_1():
    vector = amplitude_at(1, 3)
    assert np.isclose(abs(vector[1]), 1), f"With k = 1 and n = 3 the amplitude is at index {int(np.argmax(abs(vector)))}."


def test_other_sizes():
    for n in (3, 6):
        for k in range(2**n):
            vector = amplitude_at(k, n)
            assert np.isclose(abs(vector[k]), 1), (
                f"With k = {k} and n = {n}, the amplitude is at index {int(np.argmax(abs(vector)))}."
            )
