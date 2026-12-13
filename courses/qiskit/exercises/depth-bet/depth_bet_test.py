from qiskit import QuantumCircuit

from depth_bet import prediction, qc


def lesson_circuit():
    qc = QuantumCircuit(3)
    qc.h(0)
    qc.x(1)
    qc.cx(0, 1)
    qc.z(2)
    qc.h(1)
    return qc


def test_your_bet_is_the_depth_of_qc():
    assert prediction == qc.depth(), (
        "Your bet does not match `qc.depth()`. A gate waits until its qubits are free: count the layers."
    )


def test_circuit_is_unchanged():
    assert qc == lesson_circuit(), (
        f"`qc` now has {qc.num_qubits} qubits and the gates {dict(qc.count_ops())}; the lesson's circuit changed."
    )
