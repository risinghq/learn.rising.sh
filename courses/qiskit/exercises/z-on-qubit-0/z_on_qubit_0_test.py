from qiskit import QuantumCircuit

from circuits import state

from z_on_qubit_0 import z_on_qubit_0


def test_z_of_qubit_0_in_two_qubits():
    labels = list(z_on_qubit_0(2).paulis.to_labels())
    assert labels == ["IZ"], f"With n = 2, `z_on_qubit_0` returns {labels}."


def test_other_sizes():
    for n in (1, 3, 5):
        labels = list(z_on_qubit_0(n).paulis.to_labels())
        assert labels == ["I" * (n - 1) + "Z"], f"With n = {n}, `z_on_qubit_0` returns {labels}."


def test_value_on_a_state():
    qc = QuantumCircuit(2)
    qc.x(0)
    value = round(float(state(qc).expectation_value(z_on_qubit_0(2)).real), 6)
    assert value == -1.0, f"With n = 2 and the state |01>, `z_on_qubit_0` measures {value}."
