from qiskit.circuit.library import n_local

from nlocal_parameters import ansatz, prediction


def test_bet_is_the_number_of_parameters_of_ansatz():
    assert prediction == ansatz.num_parameters, (
        "Your bet does not match `ansatz.num_parameters`. Count the layers of rotations: there is one more than the repetitions."
    )


def test_same_circuit():
    lesson = n_local(3, "rx", "cz")
    assert ansatz.num_qubits == lesson.num_qubits and ansatz.count_ops() == lesson.count_ops(), (
        f"`ansatz` now has {ansatz.num_qubits} qubits and the gates {dict(ansatz.count_ops())}; the circuit from the lesson changed."
    )
