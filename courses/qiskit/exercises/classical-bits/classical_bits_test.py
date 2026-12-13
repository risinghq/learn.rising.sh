from qiskit import QuantumCircuit

from classical_bits import prediction, qc


def lesson_circuit():
    qc = QuantumCircuit(3, 1)
    qc.x([0, 2])
    qc.measure_all()
    return qc


def placed(qc):
    return [(inst.operation.name, [qc.find_bit(q).index for q in inst.qubits]) for inst in qc.data]


def test_your_bet_is_the_number_of_classical_bits_of_qc():
    assert prediction == qc.num_clbits, (
        "Your bet does not match `qc.num_clbits`. Remember: `measure_all` does not reuse the register `c` that already existed."
    )


def test_circuit_is_unchanged():
    assert qc == lesson_circuit(), (
        f"`qc` now has {qc.num_qubits} qubits, {qc.num_clbits} classical bits and the operations {placed(qc)}; "
        "the lesson's circuit changed."
    )
