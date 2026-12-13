from qiskit import QuantumCircuit

from circuits import counts

from read_bitstring import circuit, prediction


def lesson_circuit():
    qc = QuantumCircuit(3)
    qc.x([0, 2])
    qc.measure_all()
    return qc


def placed(qc):
    return [(inst.operation.name, [qc.find_bit(q).index for q in inst.qubits]) for inst in qc.data]


def test_your_bet_is_the_string_qiskit_measures():
    got = sorted(counts(circuit))
    assert got == [prediction], (
        "Your bet does not match the measured string. Write the bit of qubit 2 first and the bit of qubit 0 last."
    )


def test_circuit_is_unchanged():
    assert circuit == lesson_circuit(), (
        f"`circuit` now has {circuit.num_qubits} qubits and the operations {placed(circuit)}; the lesson's circuit changed."
    )
